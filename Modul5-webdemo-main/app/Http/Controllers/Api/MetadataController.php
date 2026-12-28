<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Throwable;

class MetadataController extends Controller
{
    private function endpoint(string $type): string
    {
        return config('services.tenrai.base_url')
            . '/' . strtolower($type);
    }

    private function normalize(array $item, string $type): array
    {
        $isAnime = $type === 'Anime';

        $dateValue = data_get(
            $item,
            $isAnime ? 'aired.from' : 'published.from'
        );

        $releaseDate = null;
        $releaseYear = $item['year'] ?? null;

        if (is_string($dateValue)) {
            if (preg_match('/^\d{4}-\d{2}-\d{2}/', $dateValue)) {
                $releaseDate = substr($dateValue, 0, 10);
            }

            if (!$releaseYear && preg_match('/^(\d{4})/', $dateValue, $matches)) {
                $releaseYear = (int) $matches[1];
            }
        }

        $authorsData = $item['authors'] ?? [];

        $authors = collect($authorsData)
            ->pluck('name')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $illustrators = collect($authorsData)
            ->filter(function ($author) {
                return Str::contains(
                    strtolower($author['role'] ?? ''),
                    'art'
                );
            })
            ->pluck('name')
            ->filter()
            ->unique()
            ->values()
            ->all();

        $studios = collect($item['studios'] ?? [])
            ->pluck('name')
            ->filter()
            ->values()
            ->all();

        $genres = collect($item['genres'] ?? [])
            ->pluck('name')
            ->filter()
            ->values()
            ->all();

        $coverUrl = data_get($item, 'images.webp.large_image_url')
            ?? data_get($item, 'images.jpg.large_image_url')
            ?? data_get($item, 'images.webp.image_url')
            ?? data_get($item, 'images.jpg.image_url');

        return [
            'external_id' => isset($item['mal_id'])
                ? (string) $item['mal_id']
                : null,

            'external_source' => 'Tenrai',

            'external_url' => $item['url'] ?? null,

            'title' => $item['title_english']
                ?: ($item['title'] ?? ''),

            'original_title' => $item['title'] ?? null,

            'type' => $type,

            'synopsis' => $item['synopsis'] ?? null,

            'genre' => implode(', ', $genres),

            'genres' => $genres,

            'episodes' => $isAnime
                ? ($item['episodes'] ?? null)
                : null,

            'chapters' => !$isAnime
                ? ($item['chapters'] ?? null)
                : null,

            'authors' => $authors,

            'illustrators' => $illustrators,

            'studios' => $studios,

            'release_year' => $releaseYear,

            'release_date' => $releaseDate,

            'status' => $item['status'] ?? null,

            'season' => $isAnime
                ? ($item['season'] ?? null)
                : null,

            'cover_url' => $coverUrl,
        ];
    }

    public function search(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:Anime,Manga',
            'q' => 'required|string|min:2|max:100',
        ]);

        $type = $validated['type'];

        try {
            $response = Http::acceptJson()
                ->timeout(15)
                ->retry(1, 300)
                ->get($this->endpoint($type), [
                    'q' => $validated['q'],
                    'limit' => 8,
                ]);

            if (!$response->successful()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Layanan metadata sedang tidak tersedia.',
                    'provider_status' => $response->status(),
                ], 502);
            }

            $items = $response->json('data', []);

            $results = collect($items)
                ->map(fn ($item) => $this->normalize($item, $type))
                ->values();

            return response()->json([
                'success' => true,
                'message' => 'Pencarian metadata berhasil.',
                'source' => 'Tenrai',
                'data' => $results,
            ]);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghubungi layanan metadata. Coba lagi nanti.',
            ], 503);
        }
    }

    public function show(string $type, string $id)
    {
        if (!in_array($type, ['Anime', 'Manga'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Tipe media tidak valid.',
            ], 422);
        }

        if (!ctype_digit($id)) {
            return response()->json([
                'success' => false,
                'message' => 'ID metadata tidak valid.',
            ], 422);
        }

        try {
            $response = Http::acceptJson()
                ->timeout(15)
                ->retry(1, 300)
                ->get($this->endpoint($type) . '/' . $id);

            if (!$response->successful()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Detail metadata tidak ditemukan atau layanan sedang bermasalah.',
                ], $response->status() === 404 ? 404 : 502);
            }

            $item = $response->json('data');

            if (!is_array($item)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Format metadata tidak valid.',
                ], 502);
            }

            return response()->json([
                'success' => true,
                'message' => 'Detail metadata berhasil diambil.',
                'source' => 'Tenrai',
                'data' => $this->normalize($item, $type),
            ]);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil detail metadata.',
            ], 503);
        }
    }
}