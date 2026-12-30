<?php
// Add overflow storage only. Never rebuild or widen the shared request log.
if (PHP_SAPI !== 'cli' || posix_geteuid() !== 0 || ($argv[1] ?? '') !== '--apply') {
    exit(1);
}

define('_FOLDERSITE_', dirname(__DIR__));
require _FOLDERSITE_.'/config.php';
require _FOLDERSITE_.'/core/lib/Mysql.Class.php';
require _FOLDERSITE_.'/core/functions.php';

$db = connect_to_MySQL_directory();
if (!$db->query('SET SESSION lock_wait_timeout=5')
    || !$db->getOne("SELECT UNCOMPRESS(COMPRESS('test')) = 'test'")) {
    throw new RuntimeException('Booking log: failed compression or metadata lock preflight');
}

if (!$db->query('CREATE TABLE IF NOT EXISTS `1_vpn_booking_response` (
    request_id BIGINT NOT NULL PRIMARY KEY,
    body_zlib LONGBLOB NOT NULL,
    FOREIGN KEY (request_id) REFERENCES `1_vpn_req_log` (id) ON DELETE CASCADE
) ENGINE=InnoDB')) {
    throw new RuntimeException('Booking log: create failed, errno '.(int)$db->last_errno());
}

if (!$db->getOne("SELECT COUNT(*) FROM information_schema.REFERENTIAL_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='1_vpn_booking_response'
    AND REFERENCED_TABLE_NAME='1_vpn_req_log' AND DELETE_RULE='CASCADE'")
    || !$db->getOne("SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='1_vpn_booking_response'
    AND COLUMN_NAME='body_zlib' AND DATA_TYPE='longblob'")) {
    throw new RuntimeException('Booking log: wrong overflow schema');
}
echo "Booking log overflow storage ready.\n";
