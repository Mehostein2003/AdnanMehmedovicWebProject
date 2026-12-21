<?php
require_once __DIR__ . '/BaseDao.php';

class ReviewDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct(
            'reviews',
            ['user_id', 'vehicle_id', 'rating', 'comment']
        );
    }

    // The author's name is added (user_name), so the vehicle page can show who wrote a review
    // without loading the users list (which only admins may read).
    public function getAll(): array
    {
        return $this->query(
            'SELECT r.*, u.name AS user_name FROM reviews r
             JOIN users u ON u.id = r.user_id
             ORDER BY r.created_at DESC'
        );
    }

    public function getById(int $id): ?array
    {
        return $this->queryOne(
            'SELECT r.*, u.name AS user_name FROM reviews r
             JOIN users u ON u.id = r.user_id
             WHERE r.id = :id',
            [':id' => $id]
        );
    }

    public function getByUserId(int $userId): array
    {
        return $this->query(
            'SELECT * FROM reviews WHERE user_id = :user_id',
            [':user_id' => $userId]
        );
    }

    public function getByVehicleId(int $vehicleId): array
    {
        return $this->query(
            'SELECT * FROM reviews WHERE vehicle_id = :vehicle_id',
            [':vehicle_id' => $vehicleId]
        );
    }
}
