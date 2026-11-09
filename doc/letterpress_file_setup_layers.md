# Letterpress File Setup - Layers

## Things to Know Before Proofing

- **MBO converts colors to CMYK** and often doesn't retain text strokes or overprint settings.
- You **always need to apply the Pantone color swatch** in the design file, even if the colors look OK when you open it in Illustrator.
- Some people recommend proofing directly from product files, but if you follow the directions below carefully, you'll be safe working from the WTP.

---

## Layers

- Name each layer with its **Pantone spot color value**, with **no spaces** in the name (example: `7764U`).
- You will need a **separate layer for each color**. All items on an individual layer should have the same Pantone value as the layer name.

### Layer Checklist

- [ ] Separate each color into its own layer.
- [ ] Name each layer with the Pantone Spot Color used in that layer.
- [ ] An editable text group must be saved for all text.
- [ ] The editable text layer/group must be **locked**, **hidden**, and in the **same exact placement** as the outlined text.
- [ ] Guides can be kept at the bottom of one of the color layers.
- [ ] If the item was ordered with a **shape (die-cut)**, the shape layer should be present and at the **very top**, above the Pantone layer(s).
- [ ] Be sure to follow Minted's minimum font guidelines.

---

## Color Layer Name Exceptions

Three colors in the Minted wedding letterpress swatch library use non-standard names. These colors don't use the standard `numerals+U` naming convention, so it's best to memorize the correct layer names. The colors and their layer names are:

| Color Name        | Also Listed As                 | Required Layer Name | Notes                                       |
| :---------------- | :----------------------------- | :------------------ | :------------------------------------------ |
| **Neutral Black** | Soft Black (on Minted website) | `NeutralBlackU`     | Non-numeric prefix + `U`                    |
| **Warm Gray**     | Graphite                       | `WarmGray11U`       | Non-numeric prefix + `11U`                  |
| **Blind Deboss**  | —                              | `BlindDeboss`       | **No `"U"`** is included in this layer name |

---

## Layer Setup Examples

### WTP Example Layers

This is an example of what you'll see when you first open up the WTP for a wedding letterpress order:

![WTP Initial Layer Setup](../public/asset/letterpress_file_setup_layers/layer_setup.png)

### Correct Layer Setup

![Correct Letterpress Layer Setup](../public/asset/letterpress_file_setup_layers/correct_layer_setup.png)

This is an example of the same file after the DA has adjusted the layer setup correctly:

- **Only two layers are present**, one for each color in the file.
- Both layers are named with the **correct naming convention** for the Pantone color.
- Both layers have a **visible compound path** (made by combining any outlined text with any design elements), and a **hidden and locked editable group** (which contains editable text in case of reproofs).
- The bottom color layer also includes **guides**.

---

## Step-by-Step Instructions

### 1. Getting Started

1. **Delete any extra layers** (for example, the background layer).
2. **Move guides** to the bottom of one of the color layers.
3. **Delete any extra paths or objects** (for example, a white rectangle path) on the background layer.

### 2. Working with Color Layers

1. Use a **separate layer for each color**, with no other layers.
2. **Rename each color layer** using the Pantone color code:
   - _For example, if the Pantone swatch used is **Stone**, locate that swatch in the Wedding Letterpress swatch library and name the layer using the Pantone code, with no spaces in the name. Name the color layer for the Stone elements `2178U`._
3. **Apply the Pantone swatch** to all items on the color layer using the **Recolor Artwork** tool.
   - _The recolor tool is also very helpful for ensuring only 1 color exists on each color layer._

### 3. Fonts

- Remember that for letterpress, the stroke on thinner fonts, like scripts, must be a bit thicker than for normal proofs.
- In general, apply a **`0.1 pt` stroke** to most regular fonts.
- Apply a **thicker stroke** to thin fonts or script fonts.

### 4. Finalizing the Layer Structure

1. Once you're finished proofing, create a group on each separate color layer, including both the text and any design elements. Name this group **`editable`**.
2. **Duplicate** the `"editable"` group, leaving it in **exactly the same position** as the original group.
3. Turn the **visibility off** for the original `"editable"` group and **lock it**.
4. In the new group, **outline all text** (`Type > Create Outlines`).
5. Go to **`Object > Expand`**, and in the dialog box, select **Stroke** and **Fill**. Sometimes you may need to do this more than once. The goal is to apply the stroke to the fill fully so that there appears to be no stroke.
6. **Create a compound path** (`Object > Compound Path > Make` or `Ctrl/Cmd + 8`), including text and design elements. There should now be one compound path and one editable group on each color layer. Make sure the compound path is named **`compound`**.
7. Make sure **Overprint Fill** and **Overprint Stroke** are selected in the Attributes panel for each color layer.

---

## Note: Expanding Stroke and Fill Before Creating a Compound Path

> **Important:** Most fonts on letterpress cards require a stroke. However, the **final compound path cannot have a stroke**. Using **Expand** will apply the stroke to the text; after that, you can create a compound path (with the stroke already applied).

1. Here, the text has just been outlined, and you can see that this is a selection of mixed objects, some with a stroke and some without (represented by the `?`):

   ![Mixed Object Panel After Outlining Text](../public/asset/letterpress_file_setup_layers/mixed_object_panel.png)

2. We must apply the stroke, so use the **Expand** command (`Object > Expand`). After doing that once, the stroke is still present:

   ![Mixed Object Panel Still Showing Stroke](../public/asset/letterpress_file_setup_layers/mixed_object_panel.png)

3. Expand again (`Object > Expand`). This time it opens a dialog box—**select all options that aren't greyed out** (**Object**, **Fill**, **Stroke**), and click **OK**:

   ![Expand Dialog Box Options](../public/asset/letterpress_file_setup_layers/expand_panel.png)

4. Now, you can see that the stroke has been applied (no stroke remains on the Group):

   ![Group Panel After Expanding Stroke](../public/asset/letterpress_file_setup_layers/group.png)

5. Finally, create the **Compound Path** (`Object > Compound Path > Make`). Notice that there is **no stroke** on the final compound path:

   ![Final Compound Path With No Stroke](../public/asset/letterpress_file_setup_layers/compound_path.png)
