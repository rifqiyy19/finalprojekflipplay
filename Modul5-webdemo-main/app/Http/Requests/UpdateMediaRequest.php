<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $mediaId = $this->route('id');

        return [
            'title' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('media', 'title')->ignore($mediaId),
            ],

            'type' => 'sometimes|required|in:Anime,Manga',
            'genre' => 'sometimes|required|string|max:255',

            'episodes' => 'nullable|required_if:type,Anime|integer|min:1',
            'chapters' => 'nullable|required_if:type,Manga|integer|min:1',

            'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',

            'synopsis' => 'nullable|string|max:20000',

            'authors' => 'nullable|array',
            'authors.*' => 'string|max:255',

            'illustrators' => 'nullable|array',
            'illustrators.*' => 'string|max:255',

            'studios' => 'nullable|array',
            'studios.*' => 'string|max:255',

            'release_year' => 'nullable|integer|between:1900,2100',
            'release_date' => 'nullable|date',

            'status' => 'nullable|string|max:100',
            'season' => 'nullable|string|max:50',

            'cover_url' => 'nullable|url|max:2000',

            'external_source' => 'nullable|string|max:50',
            'external_id' => 'nullable|string|max:100',
            'external_url' => 'nullable|url|max:2000',
        ];
    }
}