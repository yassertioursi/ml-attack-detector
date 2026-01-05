<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('attack_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable()->index();
            $table->string('source_ip', 45)->nullable()->index();
            $table->string('endpoint', 500)->nullable();
            $table->text('payload');
            $table->string('attack_type', 50)->index();
            $table->decimal('confidence', 5, 4)->index();
            $table->timestamps();

            // Index for common queries
            $table->index(['attack_type', 'created_at']);
            $table->index(['confidence', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attack_logs');
    }
};
