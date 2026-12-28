<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    protected $fillable = [
        'title',
        'type',
        'genre',
        'episodes',
        'chapters',
        'thumbnail',
        'synopsis',
        'authors',
        'illustrators',
        'studios',
        'release_year',
        'release_date',
        'status',
        'season',
        'cover_url',
        'external_source',
        'external_id',
        'external_url',
    ];

    protected function casts(): array
    {
        return [
            'authors' => 'array',
            'illustrators' => 'array',
            'studios' => 'array',
            'release_year' => 'integer',
            'release_date' => 'date:Y-m-d',
        ];
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }
}