# Product Review System (PRS)

An interactive, responsive, and visually appealing e-commerce styling product catalog and review platform. The system showcases apparel, shoes, and accessories for men and women, featuring star ratings, detailed product views, and user feedback capabilities.

---

## 🚀 Features

- **Responsive Design**: Mobile-friendly navigation menu with smooth transitions.
- **Product Categorization**: Dedicated catalogs for Men, Women, Shoes, and Jeans.
- **Detailed Product Views (`sproduct.html`)**: Focus pages for individual products featuring zoom-in functionality and dynamic image switching.
- **Interactive Reviews**: Displays ratings (star reviews) and user feedback fields.
- **User Authentication**: Simple login page layout for user access.
- **Blog Section**: Share updates, fashion tips, and review articles.
- **Contact & Support**: Integrated contact forms and location details.

---

## 🛠️ Technologies Used

- **Frontend Structure**: HTML5
- **Styling**: CSS3 (Vanilla CSS with dynamic hover transitions, custom cards, and grid/flexbox layouts)
- **Interactions**: JavaScript (ES6)
  - `script.js`: Controls mobile sidebar toggles and dynamic image selection.
  - `slide.js` / `movement.js`: Logic for interactive sliders and page motions.
- **Typography & Icons**: Google Fonts, Font Awesome, and Material Symbols.

---

## 📁 File Structure

```text
ProductReviewSystem/
│
├── index.html          # Homepage with hero slider and featured products
├── shop.html           # Full product catalog / review portal
├── blog.html           # Blog posts and articles page
├── about.html          # Learn more about PRS
├── contact.html        # Contact form and address
├── login.html          # User login screen
│
├── Men.html            # Category: Men's Fashion
├── Women.html          # Category: Women's Fashion
├── shoes.html          # Category: Footwear
├── Jeans.html          # Category: Denim collection
│
├── sproduct.html       # Individual product detail view (Generic)
├── sproduct[2-10].html # Specific product detail views
├── jeans[1-8].html     # Detailed denim product pages
├── shoes[1-8].html     # Detailed footwear product pages
├── women[1-8].html     # Detailed women's wear product pages
│
├── style.css           # Central stylesheet with custom animations
├── script.js           # Navigation drawer and basic DOM scripts
├── slide.js            # Image slider functionality
└── movement.js         # Interactive hover/animation scripts
```

---

## 🏁 How to Run

1. Clone or download this repository.
2. Open [index.html](index.html) in any modern web browser (Google Chrome, Firefox, Safari, Microsoft Edge).
3. Navigate through the header menu to browse categories, read reviews, or view specific products.
