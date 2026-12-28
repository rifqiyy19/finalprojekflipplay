<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->longText('synopsis')->nullable();

            $table->json('authors')->nullable();
            $table->json('illustrators')->nullable();
            $table->json('studios')->nullable();

            $table->unsignedSmallInteger('release_year')->nullable();
            $table->date('release_date')->nullable();

            $table->string('status', 100)->nullable();
            $table->string('season', 50)->nullable();

            $table->text('cover_url')->nullable();

            $table->string('external_source', 50)->nullable();
            $table->string('external_id', 100)->nullable();
            $table->text('external_url')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropColumn([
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
            ]);
        });
    }
};
