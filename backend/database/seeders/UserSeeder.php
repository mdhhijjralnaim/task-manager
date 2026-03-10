<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Hijjral Naim',
                'email' => 'admin@taskmanager.test',
                'password' => Hash::make('password'),
                'role' => UserRole::ADMIN->value,
            ],
            [
                'name' => 'Budi Santoso',
                'email' => 'budi@taskmanager.test',
                'password' => Hash::make('password'),
                'role' => UserRole::MANAGER->value,
            ],
            [
                'name' => 'Siti Aminah',
                'email' => 'siti@taskmanager.test',
                'password' => Hash::make('password'),
                'role' => UserRole::MEMBER->value,
            ],
            [
                'name' => 'Aditya Pratama',
                'email' => 'aditya@taskmanager.test',
                'password' => Hash::make('password'),
                'role' => UserRole::MEMBER->value,
            ],
            [
                'name' => 'Dewi Lestari',
                'email' => 'dewi@taskmanager.test',
                'password' => Hash::make('password'),
                'role' => UserRole::MEMBER->value,
            ],
            [
                'name' => 'Hendra Kusuma',
                'email' => 'hendra@taskmanager.test',
                'password' => Hash::make('password'),
                'role' => UserRole::MANAGER->value,
            ],
        ];

        foreach ($users as $userData) {
            User::updateOrCreate(
                ['email' => $userData['email']],
                $userData
            );
        }
    }
}
