# Letterpress File Setup - Details

## Line Thickness

Thin lines will wash off during the plate-making process. **All lines should have a thickness of `0.75 pt` or more.**

## ![Line Thickness Guide](../public/asset/letterpress_file_setup_details/1.png)

## Type Size

Always reference the **Minted Comprehensive Font List** to ensure any fonts in a letterpress item are above the minimum font size. Letterpress excels at printing type and handles most fonts very well. However, any font that is too small will wash off during the plate-making process.

- **Never use text sizes smaller than the Minted minimum guidelines.** This is a must for letterpress cards.
- **Add at least a `0.1 pt` stroke** to most fonts.
- **Do not track or kern too tightly.**

---

## Minimum Stroke: Common Fonts

A common error when proofing letterpress items is text with no stroke or a stroke that is too thin. A missing stroke or insufficient stroke size can cause fine details to wash off during the plate-making process, resulting in broken lines in the finished product.

### Common Fonts to Pay Attention To:

| Font Name          | Minimum Recommended Stroke | Notes                             |
| :----------------- | :------------------------- | :-------------------------------- |
| **Engravers MT**   | `0.1 pt`                   | Fine serifs need reinforcement    |
| **Burgues Script** | `0.3 pt`                   | Delicate script loops & hairlines |
| **Mrs. Eaves**     | `0.2 pt`                   | Thin serifs & small details       |

---

## Knockout Type

Although rare, knockout text is occasionally used in letterpress designs. Keep the font larger if you work on a design with knockout text. Consider adding a stroke as well to compensate for ink spread (ink filling in reverse type).

- **Knockout type should be `2+ points` larger** than Minted's minimum suggested font size.
- **Add a stroke** to help maintain legibility in the finished printed product.

_For example, see the "M" monogram in the Abiding Love Letterpress Invitation:_

![Knockout Monogram Type Example](../public/asset/letterpress_file_setup_details/2.png)

---

## What is Overprinting?

When two different colors overlap, it is called **overprinting**. Pantone spot colors (ink) will multiply when printed on top of one another.

![Overprinting Diagram](../public/asset/letterpress_file_setup_details/3.png)

### Things to Keep in Mind:

- **Be mindful of overlapping colors.**
- **Dark colors can be overprinted on lighter colors.** As a best practice, dark colors should be at the top of the layers, and light colors should be at the bottom.
- **Ensure the Overprint Fill and Overprint Stroke boxes are checked** on the Attributes panel (`Window > Attributes`). Most letterpress product files have these checkboxes selected; however, altering designs can change them. If one is greyed out, select any available option.

![Attributes Panel Overprint Settings](../public/asset/letterpress_file_setup_details/4.png)

### Overprinting Example: Designer View vs. Printer Plate Output

For example, look at a 2-color card in **Stone** and **Matte Gold** without the selected `Overprint Fill` and `Overprint Stroke` settings:

1. **As DAs, we see a design file with no obvious issues:**

   ![Design File Display on Screen](../public/asset/letterpress_file_setup_details/5.png)

2. **The printer receives a file with two separate plates.** The Stone plate looks fine:

   ![Stone Layer Plate](../public/asset/letterpress_file_setup_details/6.png)

3. **The Matte Gold plate contains unintended knockouts:**
   Where the darker Stone color overlaps the Matte Gold, knockouts are created. Slight shifting between the two colors during the press run causes visible misregistration gaps.

   ![Matte Gold Plate with Knockout Issues](../public/asset/letterpress_file_setup_details/7.png)

> **Fix:** Always ensure **Overprint Fill** and **Overprint Stroke** are enabled so plates don't knock out overlapping colors.

---

## How Do We Fix Overprinting? Trapping

When two colors are next to each other but are not supposed to overlap, it can cause printing inconsistencies.

- To ensure consistency throughout a print run, we use **trapping**.
- Trapping involves adding space (sometimes called the **spread**) during print production to eliminate press misregistration.
- When colors are not supposed to overlap and are close enough that shifting can cause errors during a print run, **always build in space so colors do not touch or overlap**.

---

## Overlapping Blind Deboss

A growing trend of intentionally overlapping blind deboss and ink elements is popular in wedding suites:

![Overlapping Blind Deboss Example](../public/asset/letterpress_file_setup_details/8.png)

---

## Working with Overlapping Blind Deboss (Overprint)

To successfully produce letterpress designs that overlap Blind Deboss, **all design elements require Overprint Attributes applied**:

- **SKU Templates** with overlapping Blind Deboss will have Overprint Attributes applied by default.
- **Any new design elements or text** added to the design will require Overprint Attributes to be applied manually:
  - **Vector / Compound objects**: Apply **Overprint Fill**
  - **Text with stroke**: Apply **Overprint Fill** AND **Overprint Stroke**
- **Attributes Location**: `Window > Attributes`

![Working with Overlapping Blind Deboss (Overprint)](../public/asset/letterpress_file_setup_details/9.png)

![Working with Overlapping Blind Deboss (Overprint)](../public/asset/letterpress_file_setup_details/10.png)

---

## QC and PrePress

When done correctly, the PrePress file should **not contain any "knockout" portions** of overlapping areas.

> [!TIP]
> In Acrobat's **Output Preview**, uncheck all colors except **Blind Deboss** to quickly spot any unwanted knockout areas.

### Example: Incorrect — Missing Overprint Attributes

_(Contains white/knockout gaps where ink and deboss overlap)_

![Incorrect - Missing Overprint Attributes](../public/asset/letterpress_file_setup_details/11.png)

### Example: Correct — No Knockout Spaces from Overlapping

_(Solid continuous plate without knockout gaps)_

![Correct - No Knockout Spaces from Overlapping](../public/asset/letterpress_file_setup_details/12.png)
