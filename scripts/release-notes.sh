#!/usr/bin/env bash
# Quyết định có phát hành phiên bản mới không, và soạn ghi chú phát hành cho commit đang đứng (thường là main).
# Dùng trong .github/workflows/deploy.yml sau khi triển khai thành công; chạy tay để xem trước:
#
#   ./scripts/release-notes.sh               # in VERSION=X.Y.Z rồi ghi chú, hoặc VERSION= (rỗng) nếu không phát hành
#   ./scripts/release-notes.sh --version     # chỉ in số phiên bản sẽ phát hành (rỗng nếu không)
#   ./scripts/release-notes.sh --tag v1.0.1  # ghi chú cho một tag đã có (tạo lại Release bị lỗi)
#
# Quy tắc: chỉ phát hành khi bạn NÂNG SỐ trong Backend/pom.xml lên lớn hơn tag vX.Y.Z mới nhất
# (dùng scripts/bump-version.sh). Merge vào main không đổi số thì vẫn triển khai lên máy chủ,
# nhưng không có tag và bản phát hành mới.
# Ghi chú phát hành: lấy mục "## [X.Y.Z]" trong CHANGELOG.md nếu có, không thì liệt kê các commit.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

semver_gt() { [ "$1" != "$2" ] && [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | tail -n 1)" = "$1" ]; }

fixed_tag=""
if [ "${1:-}" = "--tag" ]; then
  fixed_tag="${2:-}"
  if [[ ! "$fixed_tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || ! git rev-parse -q --verify "refs/tags/$fixed_tag" >/dev/null; then
    echo "Không có tag $fixed_tag" >&2
    exit 1
  fi
  shift 2
fi

all_tags="$(git tag -l 'v*' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V || true)"
if [ -n "$fixed_tag" ]; then
  # tag lớn nhất còn nhỏ hơn tag cần ghi chú
  latest_tag=""
  while read -r tg; do
    if [ -n "$tg" ] && semver_gt "${fixed_tag#v}" "${tg#v}"; then latest_tag="$tg"; fi
  done <<<"$all_tags"
  next="${fixed_tag#v}"
  head_ref="$fixed_tag"
else
  latest_tag="$(tail -n 1 <<<"$all_tags")"
  pom_version="$(sed -n '/<artifactId>taskify-backend<\/artifactId>/{n;s:.*<version>\(.*\)</version>.*:\1:p;}' Backend/pom.xml)"
  pom_version="${pom_version%-SNAPSHOT}"
  if [[ ! "$pom_version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "Không đọc được phiên bản trong Backend/pom.xml: '$pom_version'" >&2
    exit 1
  fi
  next=""
  if [ -z "$latest_tag" ] || semver_gt "$pom_version" "${latest_tag#v}"; then
    next="$pom_version"
  fi
  head_ref="HEAD"
fi

if [ "${1:-}" = "--version" ]; then
  echo "$next"
  exit 0
fi

echo "VERSION=$next"
if [ -z "$next" ]; then
  echo "Phiên bản trong Backend/pom.xml chưa lớn hơn ${latest_tag:-tag mới nhất}: không phát hành."
  exit 0
fi

if [ -n "$latest_tag" ]; then
  range="$latest_tag..$head_ref"
else
  range="$head_ref"
fi

section="$(awk -v v="$next" '
  index($0, "## [" v "]") == 1 { on = 1; next }
  on && /^## \[/ { exit }
  on && /^\[[^]]+\]: / { exit }
  on { print }
' CHANGELOG.md 2>/dev/null || true)"

if [ -n "$(tr -d '[:space:]' <<<"$section")" ]; then
  printf '%s\n' "$section"
else
  echo "### Thay đổi"
  echo
  git log --no-merges --format='- %s (%h)' "$range"
fi
if [ -n "$latest_tag" ]; then
  echo
  echo "So sánh đầy đủ: https://github.com/NguyenTanSang2210/Taskify/compare/$latest_tag...v$next"
fi
