<?php
require dirname(__DIR__).'/core/private-documents.php';
function expectDocument($expected,$actual) {
    if ($expected!==$actual) throw new RuntimeException('Private document test failed');
}
foreach (['../x','a/b','a\\b',".","..","bad\nfile","bad\0file",''] as $invalid) {
    expectDocument(false,crm_document_valid_name($invalid));
}
expectDocument(true,crm_document_valid_name('счёт 12.pdf'));
expectDocument(true,crm_document_attachment_is_linked('[{"doc":"bill.pdf"}]','bill.pdf'));
expectDocument(false,crm_document_attachment_is_linked('[{"doc":"bill.pdf"}]','other.pdf'));
expectDocument(false,crm_document_attachment_is_linked('[{"doc":"../bill.pdf"}]','../bill.pdf'));
expectDocument(false,crm_document_attachment_is_linked('invalid','bill.pdf'));
expectDocument('private-document.php?id=5&doc=a%26b.pdf',crm_document_link(5,'a&b.pdf'));
echo "Private documents OK\n";
