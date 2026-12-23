#!/usr/bin/env bash
# Nâng số phiên bản Taskify ở mọi chỗ cùng lúc, để lần merge vào main tiếp theo tạo bản phát hành.
#
#   ./scripts/bump-version.sh 1.1.0
#
# Sửa: Backend/pom.xml, frontend/package.json + package-lock.json, e2e/package.json + package-lock.json,
# và thêm mục "## [1.1.0] - <hôm nay>" đầu CHANGELOG.md (nếu chưa có) để bạn ghi nội dung.
# Không commit: xem lại bằng git diff, ghi CHANGELOG rồi tự commit lên develop.
#
# Gợi ý chọn số (Semantic Versioning): sửa lỗi nhỏ → 1.0.1; thêm chức năng → 1.1.0; thay đổi lớn,
# không tương thích → 2.0.0. Sửa nhỏ không cần phiên bản mới thì không chạy script này: merge vẫn
# triển khai lên máy chủ, chỉ không tạo bản phát hành.
set -euo pipefail

new="${1:-}"
if [[ ! "$new" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Cách dùng: $0 X.Y.Z   (vd. $0 1.1.0)" >&2
  exit 2
fi
cd "$(dirname "${BASH_SOURCE[0]}")/.."

current="$(sed -n '/<artifactId>taskify-backend<\/artifactId>/{n;s:.*<version>\(.*\)</version>.*:\1:p;}' Backend/pom.xml)"
current="${current%-SNAPSHOT}"
if [ "$current" = "$new" ] || [ "$(printf '%s\n%s\n' "$current" "$new" | sort -V | tail -n 1)" != "$new" ]; then
  echo "Số mới $new phải lớn hơn số hiện tại $current" >&2
  exit 1
fi

# pom.xml: chỉ dòng <version> ngay sau artifactId của dự án
sed -i "/<artifactId>taskify-backend<\/artifactId>/{n;s:<version>[^<]*</version>:<version>$new</version>:;}" Backend/pom.xml

# package.json và dòng version của gói gốc trong package-lock.json
for dir in frontend e2e; do
  node -e '
    const fs = require("fs");
    const [dir, v] = process.argv.slice(1);
    for (const f of ["package.json", "package-lock.json"]) {
      const p = `${dir}/${f}`;
      if (!fs.existsSync(p)) continue;
      const j = JSON.parse(fs.readFileSync(p, "utf8"));
      j.version = v;
      if (j.packages && j.packages[""]) j.packages[""].version = v;
      fs.writeFileSync(p, JSON.stringify(j, null, 2) + "\n");
    }' "$dir" "$new"
done

today="$(date +%F)"
if grep -q "^## \[Chưa phát hành\]" CHANGELOG.md && ! grep -q "^## \[$new\]" CHANGELOG.md; then
  # mục "Chưa phát hành" (ghi dần trong lúc làm) trở thành mục của phiên bản mới
  sed "s/^## \[Chưa phát hành\].*/## [$new] - $today/" CHANGELOG.md > CHANGELOG.md.tmp && mv CHANGELOG.md.tmp CHANGELOG.md
elif ! grep -q "^## \[$new\]" CHANGELOG.md; then
  awk -v v="$new" -v d="$today" '
    !done && /^## \[/ { print "## [" v "] - " d "\n\n### Thay đổi\n\n- (ghi các thay đổi chính ở đây)\n"; done = 1 }
    { print }
  ' CHANGELOG.md > CHANGELOG.md.tmp && mv CHANGELOG.md.tmp CHANGELOG.md
fi

echo "Đã nâng $current → $new. Ghi nội dung mục [$new] trong CHANGELOG.md, xem git diff rồi commit lên develop."
