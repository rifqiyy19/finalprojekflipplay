<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use Throwable;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $query = Media::with('users');

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        $media = $query->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar media FlipPlay berhasil ditampilkan',
            'data' => MediaResource::collection($media)
        ], 200);
    }

    public function show(string $id)
    {
        $media = Media::with('users')->find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail media berhasil ditampilkan',
            'data' => new MediaResource($media)
        ], 200);
    }

    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        // Upload manual tetap menjadi prioritas.
        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')
                ->store('thumbnails', 'public');
        } elseif (!empty($data['cover_url'])) {
            // Jika tidak ada upload manual, gunakan cover metadata.
            $thumbnailPath = $this->downloadCover($data['cover_url']);

            if ($thumbnailPath) {
                $data['thumbnail'] = $thumbnailPath;
            }
        }

        $media = Media::create($data);
        $media->load('users');

        return response()->json([
            'success' => true,
            'message' => 'Media berhasil ditambahkan',
            'data' => new MediaResource($media)
        ], 201);
    }

    public function update(UpdateMediaRequest $request, string $id)
    {
        $media = Media::find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media tidak ditemukan'
            ], 404);
        }

        $data = $request->validated();
        $oldThumbnail = $media->thumbnail;
        $newThumbnail = null;

        // Upload manual memiliki prioritas tertinggi.
        if ($request->hasFile('thumbnail')) {
            $newThumbnail = $request->file('thumbnail')
                ->store('thumbnails', 'public');
        } else {
            unset($data['thumbnail']);

            // Jika cover metadata berubah, unduh cover yang baru.
            $coverChanged = array_key_exists('cover_url', $data)
                && !empty($data['cover_url'])
                && $data['cover_url'] !== $media->cover_url;

            if ($coverChanged) {
                $newThumbnail = $this->downloadCover($data['cover_url']);
            }
        }

        // Ganti thumbnail hanya jika file baru berhasil disimpan.
        if ($newThumbnail) {
            $data['thumbnail'] = $newThumbnail;
        }

        $media->update($data);

        // Hapus thumbnail lama setelah penggantian berhasil.
        if ($newThumbnail && $oldThumbnail && $oldThumbnail !== $newThumbnail) {
            Storage::disk('public')->delete($oldThumbnail);
        }

        $media->load('users');

        return response()->json([
            'success' => true,
            'message' => 'Media berhasil diperbarui',
            'data' => new MediaResource($media)
        ], 200);
    }

    /**
     * Mengunduh cover metadata dari domain yang diizinkan.
     * Hanya gambar HTTPS dari cdn.myanimelist.net yang diterima.
     */
    private function downloadCover(string $url): ?string
    {
        try {
            $parsedUrl = parse_url($url);

            if (
                !$parsedUrl ||
                ($parsedUrl['scheme'] ?? '') !== 'https' ||
                strtolower($parsedUrl['host'] ?? '') !== 'cdn.myanimelist.net' ||
                isset($parsedUrl['user']) ||
                isset($parsedUrl['pass']) ||
                (isset($parsedUrl['port']) && $parsedUrl['port'] !== 443)
            ) {
                return null;
            }

            $response = Http::timeout(15)
                ->connectTimeout(5)
                ->withOptions([
                    'allow_redirects' => false
                ])
                ->get($url);

            if (!$response->successful()) {
                return null;
            }

            $contentType = strtolower(
                trim(explode(';', $response->header('Content-Type') ?? '')[0])
            );

            $allowedTypes = [
                'image/jpeg' => 'jpg',
                'image/png'  => 'png',
                'image/webp' => 'webp',
                'image/gif'  => 'gif',
            ];

            if (!isset($allowedTypes[$contentType])) {
                return null;
            }

            $imageContents = $response->body();

            // Batasi ukuran gambar maksimal 5 MB.
            if (strlen($imageContents) === 0 || strlen($imageContents) > 5 * 1024 * 1024) {
                return null;
            }

            $filename = Str::uuid() . '.' . $allowedTypes[$contentType];
            $path = 'thumbnails/' . $filename;

            $saved = Storage::disk('public')->put($path, $imageContents);

            return $saved ? $path : null;
        } catch (Throwable $e) {
            report($e);
            return null;
        }
    }

    public function destroy(string $id)
    {
        $media = Media::find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media tidak ditemukan'
            ], 404);
        }

        if ($media->thumbnail) {
            Storage::disk('public')->delete($media->thumbnail);
        }

        $media->delete();

        return response()->json([
            'success' => true,
            'message' => 'Media berhasil dihapus'
        ], 200);
    }
}