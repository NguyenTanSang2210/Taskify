#!/usr/bin/env bash
# Tính số phiên bản tiếp theo và soạn ghi chú phát hành cho commit đang đứng (thường là main).
# Dùng trong .github/workflows/deploy.yml sau khi triển khai thành công; chạy tay để xem trước:
#
#   ./scripts/release-notes.sh            # in VERSION=... rồi ghi chú phát hành
#   ./scripts/release-notes.sh --version  # chỉ in số phiên bản (vd. 1.0.1)
#
# Cách đánh số (Semantic Versioning, tag dạng vX.Y.Z):
# - Phiên bản trong Backend/pom.xml lớn hơn tag mới nhất → dùng đúng số đó. Muốn lên 1.1.0 hay 2.0.0
#   có chủ đích: sửa pom.xml (và package.json) trên develop, thêm mục "## [1.1.0]" vào CHANGELOG.md.
# - Ngược lại tự tăng từ tag mới nhất theo các commit kể từ tag đó:
#     tăng số lớn   commit có "!:" (vd. "feat!: ...") hoặc dòng "BREAKING CHANGE"
#     tăng số giữa  commit "feat..." hoặc mã chức năng kiểu [P5-B4], [P6-A1]
#     tăng số cuối  mọi thay đổi khác (fix, docs, chore, [P5-QA] ...)
# Ghi chú phát hành: lấy mục "## [X.Y.Z]" trong CHANGELOG.md nếu có, không thì liệt kê các commit.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

semver_gt() { [ "$1" != "$2" ] && [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | tail -n 1)" = "$1" ]; }

latest_tag="$(git tag -l 'v*' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1 || true)"
latest="${latest_tag#v}"
pom_version="$(sed -n '/<artifactId>taskify-backend<\/artifactId>/{n;s:.*<version>\(.*\)</version>.*:\1:p;}' Backend/pom.xml)"
pom_version="${pom_version%-SNAPSHOT}"

if [ -n "$latest_tag" ]; then
  range="$latest_tag..HEAD"
else
  range="HEAD"
fi

if [ -z "$latest" ] || semver_gt "$pom_version" "$latest"; then
  next="$pom_version"
else
  subjects="$(git log --no-merges --format='%s' "$range")"
  bodies="$(git log --no-merges --format='%b' "$range")"
  IFS=. read -r major minor patch <<<"$latest"
  if grep -qE '^[a-z]+(\([^)]*\))?!:' <<<"$subjects" || grep -q 'BREAKING CHANGE' <<<"$bodies"; then
    next="$((major + 1)).0.0"
  elif grep -qE '^(feat(\([^)]*\))?:|\[P[0-9]+-[A-Z][0-9]+\])' <<<"$subjects"; then
    next="$major.$((minor + 1)).0"
  else
    next="$major.$minor.$((patch + 1))"
  fi
fi

if [ "${1:-}" = "--version" ]; then
  echo "$next"
  exit 0
fi

echo "VERSION=$next"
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
