# 🎥 Movie Explorer

A beautiful and fast **Movie Discovery Web App** built with **HTML, CSS, and Vanilla JavaScript**.  
It uses the **OMDb API** to fetch movie data — including posters, cast, ratings, and trailers —  
and provides a smooth SPA (Single Page Application) experience with features like Favorites and Discover.

---

## 🚀 Live Demo
🔗 **[View on Netlify](https://shimmering-cocada-e16818.netlify.app/)**  
*(replace this link after deployment)*

---

## 🧠 Features

### 🏠 **Pages**
| Page | Description |
|------|--------------|
| **Landing Page** | Intro hero section with search bar & animated slideshow |
| **Home Page** | Highlights Popular & Classic movies |
| **Search Page** | Smart search with plural-insensitive ranking (e.g. “Avenger” ≈ “Avengers”) |
| **Discover Page** | Curated movie explorer (Popular, Top Rated, New Releases, Genre-based) |
| **Movie Details Page** | Full movie info: cast, plot, trailer, and similar titles |
| **Favorites Page** | Local storage–based list of user favorites |

---

### ✨ **Key Features**
- 🔍 **Smart search system** — ranked by rating, votes & title relevance  
- 🧩 **Hash router** — no framework needed  
- 💾 **LocalStorage favorites** — heart system for movies you love  
- 🧠 **Caching & throttling** — prevents OMDb rate-limit issues  
- 🌙 **Modern responsive UI** — semantic HTML5, Flexbox, Grid, animations  
- ⚡ **Fast & offline-ready** (works as a lightweight SPA)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-------------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Data Source** | [OMDb API](https://www.omdbapi.com/) |
| **Deployment** | [Netlify](https://www.netlify.com/) + [GitHub Pages](https://pages.github.com/) |
| **Storage** | Browser LocalStorage (Favorites) |

---

## ⚙️ Setup & Installation

### 1️⃣ Clone this repository
```bash
git clone https://github.com/<your-username>/movie-explorer.git
cd movie-explorer
