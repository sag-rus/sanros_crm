#!/bin/sh
set -eu

test "$(id -u)" = 0
source_dir=/var/lib/sanata-crm/documents
target_dir=/home/rustem/crm-documents
test -d "$source_dir" && test ! -L "$source_dir" && test ! -L "$target_dir"
test "$(readlink -f /home/rustem)" = /home/rustem
test "$(readlink -f "$source_dir")" = "$source_dir"
test -z "$(find "$source_dir" -mindepth 1 ! -type f ! -type d -print -quit)"

verify_copy() {
    delta=$(rsync -rcni --out-format='%i' "$source_dir/" "$target_dir/")
    test -z "$delta" || { echo 'Private document copy does not match the source' >&2; return 1; }
}

case "${1:-}" in
    --copy)
        if [ ! -e "$target_dir" ]; then install -d -o root -g www-data -m 0750 "$target_dir"; fi
        test "$(stat -c '%u:%G:%a' "$target_dir")" = 0:www-data:750
        test -z "$(find "$target_dir" -mindepth 1 ! -type f ! -type d -print -quit)"
        rsync -a --checksum "$source_dir/" "$target_dir/"
        verify_copy
        printf 'Verified files copied: '
        find "$source_dir" -type f -printf '\n' | wc -l
        ;;
    --retire)
        test "$(stat -c '%u:%G:%a' "$target_dir")" = 0:www-data:750
        verify_copy
        archive=$(mktemp -d /var/lib/sanata-crm/previous-documents.XXXXXXXX)
        mv -- "$source_dir" "$archive/documents"
        printf 'Root-only backup: %s\n' "$archive/documents"
        ;;
    *) echo 'Usage: sh tools/relocate-private-documents.sh --copy|--retire' >&2; exit 2 ;;
esac
