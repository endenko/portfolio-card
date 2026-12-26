# 🪪 PortfolioCard

**Tạo hồ sơ cá nhân** — Live preview, editor, export JSON + share text.

## Tính năng

### 👁️ Preview
- Live portfolio card: avatar (hash-color), bio, links, projects, skills
- Auto-update khi edit

### ✏️ Editor
- Form Thông tin cá nhân (tên, vị trí, email, website, bio, địa chỉ)
- Kỹ năng: thêm/xóa chip
- Dự án: thêm/sửa/xóa (tên, mô tả, tech, link, năm)
- Liên kết: thêm/sửa/xóa (label, url)

### 📤 Export
- 📄 Tải JSON file
- 📋 Sao chép đoạn chia sẻ (clipboard)
- Xem share text preview

## Cấu trúc
```
portfolio-card/
├── index.html        # SPA 3 views (Preview / Editor / Export)
├── style.css         # Design system (warm card)
├── app.js            # State, render, drag-to-update
├── js/
│   ├── utils.js      # Pure helpers (initials, avatar color, export)
│   └── data.js       # Seed portfolio
├── tests/            # 14 tests (node:test)
├── package.json
├── LICENSE
├── .gitignore
└── README.md
```

## Chạy test
```bash
npm test
```

**14 tests pass** ✓

## Dữ liệu localStorage
Key `portfolio-card:state:v1` — JSON: `{ version, personal, projects[], skills[], links[] }`.

## License
MIT — xem file [LICENSE](./LICENSE).
