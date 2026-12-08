# FITCAST
Your wardrobe. Your style. Your forecast.

FITCAST builds outfits from the clothes you already own, based on where you are going and what the weather is like.

## HW1 feedback – what was fixed

| Feedback | Fix |
|---|---|
| "Save this look" does nothing | The outfit was being cleared right before it was shown. It is now kept, saved to **My Looks**, and the button changes to "Saved to My Looks ✓". |
| "My Wardrobe" is plain text on the outfit screen | A missing `>` in the "Save this look" button broke the next button. Fixed, and a "My Looks" button was added too. |
| A date/party shows a dress, a top and trousers | An outfit is now **either** a dress **or** a top + bottoms, never both. |
| Sunny and cloudy pick the same clothes | Each item now has a warmth (light / medium / warm). Sunny: light pieces, no jacket, plus an accessory. Cloudy: medium pieces and a light jacket. Rainy: a coat. Cold: warmest pieces, a coat and an accessory. A short weather tip is shown with each look. |
| Two tops look identical | Each item now has a short name (e.g. "White linen shirt"), shown under the photo together with the category. |

## HW2 – 10 functions

1. **Sign up / log in** – `users`
2. **Edit my profile** (name, city, °C/°F, language) – `user_profiles`
3. **Add a clothing item** with photo, short name, type, colour and warmth – `clothing_items`, `clothing_categories`, `colors`
4. **Remove a clothing item** – `clothing_items`
5. **Browse my wardrobe by category / colour** – `clothing_items`, `clothing_categories`, `colors`
6. **Choose the occasion and the weather** – `occasions`, `weather_records`
7. **Generate an outfit** (and "Generate another look") – `outfit_generations`, `outfits`, `outfit_items`
8. **Save a look and view / remove My Looks** – `saved_looks`
9. **Set my favourite styles** (e.g. minimalist, streetwear) so outfits match my taste – `styles`, `user_style_preferences`
10. **Mark a look as worn and rate it**, so the app avoids repeating outfits – `wear_history`

## Database

Folder `database/`:

| File | What it is |
|---|---|
| `FITCAST_Database.mwb` | ER diagram (MySQL Workbench model) – 14 tables |
| `fitcast_schema.sql` | Creates the `fitcast` schema and the 14 tables |
| `fitcast_data.sql` | Synthetic data – at least 100 rows in every table |
| `fitcast_bundle.sql` | **Schema + data in one file** (the full bundle) |

Rows per table: users 150 · user_profiles 150 · clothing_categories 100 · colors 100 · clothing_items 1937 · occasions 100 · styles 100 · user_style_preferences 529 · weather_records 400 · outfit_generations 400 · outfits 400 · outfit_items 1545 · saved_looks 180 · wear_history 220.

To load it: open `fitcast_bundle.sql` in MySQL Workbench and run it (⚡).
