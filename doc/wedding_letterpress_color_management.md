# Wedding Letterpress Color Management

## Pantone Matching System (PMS)

![Pantone Matching System](../public/asset/wedding_letterpress_color_management/1.png)

- The **Pantone Matching System (PMS)** has many different books of colors.
- At Minted, we use **Spot Colors** selected from Pantone's **Solid Uncoated (`U`)** book for our wedding letterpress cards.

---

## Spot Colors

![Spot Colors Overview](../public/asset/wedding_letterpress_color_management/2.png)

### What is a Spot Color?

Put simply, **spot colors are inks**. Most Pantone spot colors are beyond the CMYK gamut and cannot be accurately replicated on screen. All the colors in the Solid Uncoated Pantone book used for wedding letterpress cards are spot colors.

- **Maximum Colors per Card:** `3` spot colors maximum.
- **Swatch Library:** Minted has developed a letterpress swatch library with **59 Pantone spot colors** for customers. Custom colors (using custom CMYK values) are **not offered**.

### Core Spot Color Rules
- **Only use spot colors** from the **Minted Wedding Letterpress Pantone** swatch library.
- **Never use screens, tints, or opacities** of spot colors (must be `100%` tint and `100%` opacity).
- **Letterpress inks are transparent** and will multiply when overlapped.

---

## Color Separations

- Letterpress colors are pressed **one at a time**. A new plate is created for each color used in the design for multi-color files.
- The press, rollers, and inkwell must be cleaned between each color for a clean print. Sometimes this results in slight shifting, similar to the shifting seen on foil-pressed items.
- To ensure files generate correctly for the printers, make sure **each color is on a separate layer in Illustrator**, labeled with the exact Pantone code.

---

## Ink Coverage

- **Heavy ink coverage** (solid areas larger than **`1/2 inch` / `0.5"`**) can be challenging to print evenly and can cause lighter-weight papers to buckle and bulge.
- When heavy areas of ink are the **same color as something much thinner (like type)**, the heavy area will often have to be printed on a separate press run (requiring separate plates for the heavy area and finer details).
- **Avoid heavy ink coverage when possible**, and be especially mindful when heavy coverage shares the same color layer as thin lines or type.

---

## Blind Deboss

![Blind Deboss Example](../public/asset/wedding_letterpress_color_management/3.jpg)

**Blind debossing** is a letterpress process in which an impression is pressed into the paper **without the use of ink**.

> [!IMPORTANT]
> - If the customer's wedding letterpress card is **one color** and the Pantone color choice is **Blind Deboss**, the **QC must inform the customer** that the card won't be printed in Pantone ink (as some customers may not be aware of this).
> - If the customer intended for the card to be printed in ink, the QC should request an alternative Pantone color from our Wedding Letterpress swatch library instead of Blind Deboss.

---

## Using the Minted Letterpress Pantone Palette

- Use **only** the approved **Minted Wedding Letterpress Pantone** swatch library (within the Minted CC Library) when working on a letterpress design.
- **Note:** The Wedding Letterpress swatch library is entirely separate and different from the swatches used on **Photo Letterpress** and **Luxury Letterpress** cards.
- **Layer Naming vs. Swatch Naming:** While Illustrator swatches include color names and spaces, **layer names must not**:
  - *Example:* The swatch **Merlot** is labeled `"Merlot - 2041 U"` in the swatch library, but the Illustrator layer must be labeled **`2041U`**.

![Minted Letterpress Pantone Swatch Library](../public/asset/wedding_letterpress_color_management/4.png)

---

## What are Pantone Bridge Colors (`UP`)?

**Pantone Bridge colors** are the **CMYK equivalents of Pantone inks**. Pantone Bridge swatch libraries are conversion charts created by Pantone to specify how a solid Pantone color will appear when reproduced in CMYK. These swatch libraries exist within the Minted CC Library *(note: not every spot color has a CMYK Bridge equivalent)*.

![Pantone Bridge Swatches](../public/asset/wedding_letterpress_color_management/5.png)

### When Do I Use Pantone Bridge Colors?

Use **Pantone Bridge (`UP`)** colors when a letterpress order contains a **non-letterpress (digital) card** meant to match the letterpress item.

| Printing Type | Swatch Library to Use | Swatch Suffix | Example (Matte Silver) |
| :--- | :--- | :--- | :--- |
| **Wedding Letterpress Card** | Wedding Letterpress Pantone (Spot) | **`U`** | `Matte Silver 877 U` (Layer: `877U`) |
| **Non-Letterpress Matching Card** | Wedding Letterpress CMYK (Bridge) | **`UP`** | `Matte Silver 877 UP` (`C:28 M:19 Y:19 K:2`) |

### Sample Scenario

![Sample Order with Letterpress and Non-Letterpress Items](../public/asset/wedding_letterpress_color_management/6.png)

1. In this order, only the first item (**Invitation**) is letterpress. The **Reception Card**, **RSVP Card**, and **RSVP Envelope** are all non-letterpress (digital) cards.
2. The customer requested that all cards use the same ink color (**Matte Silver**).
3. For the **Wedding Letterpress Invitation**, apply the **`Matte Silver 877 U`** spot swatch from the Wedding Letterpress Pantone library:

   ![Matte Silver 877 U Swatch](../public/asset/wedding_letterpress_color_management/7.png) ![Applying 877 U Swatch](../public/asset/wedding_letterpress_color_management/8.png)

4. For the **non-letterpress cards**, apply the corresponding swatch from the Wedding Letterpress CMYK (Bridge) swatch library, **`Matte Silver 877 UP`**, with CMYK values of `28, 19, 19, 2`:

   ![Matte Silver 877 UP CMYK Bridge Swatch](../public/asset/wedding_letterpress_color_management/9.png)

---

## Color Mode

- **Full Letterpress Items:** Do **not** require a specific document color mode (`RGB` or `CMYK`) because Pantone spot inks are used for printing.
- **Digital Items Using Bridge Swatches:** Document color mode **must be `CMYK`**.

---

## Associated Orders & Orders with Multiple Printing Types

- When working on letterpress wedding proofs, **always check for associated orders**.
- If there is an associated order (such as a non-letterpress enclosure card), assign it to yourself and match colors using the **Bridge (`UP`) swatch library** on the enclosure card.
- **Required QC Note:** If an order includes both Letterpress and CMYK Bridge colors—or if there is an associated order with CMYK colors—the QC must include the **Letterpress & Digital Items In Order** note template so the customer is aware that slight color variations may occur between letterpress ink and digital CMYK printing.
