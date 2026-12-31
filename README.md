# CineVault

A responsive, Netflix-style streaming website powered by **Google Drive** video links with instant in-site playback and a **2-videos-per-row mobile grid**.

## Features
- **In-Site Theater Player**: Plays Google Drive videos directly inside the website using embedded `/preview` streams (plus HTML5 `<video>` support).
- **Google Drive Link Parser**: Paste any Google Drive share link (`/file/d/.../view`, `?id=...`, or raw File ID) via **+ Add Drive Video** — automatically extracts the ID and fetches the Drive thumbnail.
- **Responsive Grid**:
  - **Mobile (`< 640px`)**: 2 videos per row
  - **Tablet (`640px–1023px`)**: 3 videos per row
  - **Desktop (`1024px+`)**: 4–5 videos per row
- **Search, Categories & My List**: Filter by genre, search titles/descriptions, save favorites to **My List**, and export your catalog JSON.

## Linking Your Google Drive Videos
1. Upload your video to Google Drive.
2. Right-click → **Share** → set **General access** to **Anyone with the link → Viewer**.
3. Click **+ Add Drive Video** in the top bar and paste the share link.
