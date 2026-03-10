<?php

namespace App\Enums;

enum UserRole: string
{
    case ADMIN = 'admin';
    case MANAGER = 'manager';
    case MEMBER = 'member';

    public function label(): string
    {
        return match ($this) {
            self::ADMIN => 'Admin',
            self::MANAGER => 'Manager',
            self::MEMBER => 'Member',
        };
    }

    public function canManageTasks(): bool
    {
        return in_array($this, [self::ADMIN, self::MANAGER]);
    }

    public function canDeleteTasks(): bool
    {
        return $this === self::ADMIN;
    }
}
