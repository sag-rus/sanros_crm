# Ответы get_booking_data

Установка из корня CRM после обновления master (CLI, от root):

    php tools/install-booking-response-log.php --apply
    php tests/booking-response-log.php
    php tests/booking-response-log-db.php --temporary

Миграция создаёт только таблицу для больших ответов. Общий журнал не
перестраивается. При удалении записи журнала связанный ответ удалится
через ON DELETE CASCADE. Для очистки журнала использовать DELETE, не TRUNCATE.
Тест базы создаёт две временные таблицы, не вызывает API и не меняет заявки.

До 65 535 байт включительно в 1_vpn_req_log.answer хранится точный JSON,
который CRM отдала сайту. Для большего ответа там хранится ссылка (storage,
request_id, bookings, bytes, sha256). Полный JSON доступен через
UNCOMPRESS(1_vpn_booking_response.body_zlib). Ключ request_id — это id
запроса, а не номер брони. Старые записи не пересоздаются.

Проверка одной новой записи без вывода данных гостей (подставить ID журнала):

    SELECT l.id, l.datetime, OCTET_LENGTH(COALESCE(UNCOMPRESS(b.body_zlib), l.answer)) AS bytes,
           JSON_VALID(COALESCE(UNCOMPRESS(b.body_zlib), l.answer)) AS valid_json,
           JSON_LENGTH(COALESCE(UNCOMPRESS(b.body_zlib), l.answer), '$.result') AS bookings,
           IF(b.request_id IS NULL, NULL,
              SHA2(UNCOMPRESS(b.body_zlib), 256) = JSON_UNQUOTE(JSON_EXTRACT(l.answer, '$.sha256'))) AS hash_ok
    FROM 1_vpn_req_log l LEFT JOIN 1_vpn_booking_response b ON b.request_id=l.id
    WHERE l.action='get_booking_data' AND l.id=?;

Не переносить тела ответов в диагностику и отчёты. При ошибке записи
искать в журнале PHP «Booking response log failed» и этап request,
overflow или answer. Повторно вызывать метод для проверки не следует:
он также обрабатывает новые брони.
