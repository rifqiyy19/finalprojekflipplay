<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'genre' => $this->genre,

            'episodes' => $this->episodes,
            'chapters' => $this->chapters,

            'thumbnail' => $this->thumbnail
                ? asset('storage/' . $this->thumbnail)
                : null,

            'synopsis' => $this->synopsis,

            'authors' => $this->authors ?? [],
            'illustrators' => $this->illustrators ?? [],
            'studios' => $this->studios ?? [],

            'release_year' => $this->release_year,
            'release_date' => $this->release_date
                ? $this->release_date->format('Y-m-d')
                : null,

            'status' => $this->status,
            'season' => $this->season,

            'cover_url' => $this->cover_url,

            'external_source' => $this->external_source,
            'external_id' => $this->external_id,
            'external_url' => $this->external_url,

            'users' => $this->whenLoaded('users'),

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}