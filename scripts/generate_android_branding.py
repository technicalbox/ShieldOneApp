import os
from PIL import Image, ImageDraw, ImageFilter

SOURCE_FAVICON = "src/mobile/assets/shieldone_logo.png"
RES_DIR = "android/app/src/main/res"
BG_COLOR = (238, 241, 247, 255) # #EEF1F7

def get_base_logo(size):
    """Returns the ShieldOne logo resized to (size, size) with rounded corners."""
    im = Image.open(SOURCE_FAVICON).convert("RGBA")
    scaled = im.resize((size, size), Image.Resampling.LANCZOS)
    
    # Create smooth squircle / rounded mask (28% radius as defined in Lovable design)
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    radius = int(size * 0.28)
    draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    
    result = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    result.paste(scaled, (0, 0), mask)
    return result

def create_adaptive_foreground(canvas_size):
    """
    Android adaptive icon foreground:
    Canvas is 108dp. Safe area is center 72dp (~66.6%).
    We size the logo to ~68% of the canvas and center it on a transparent background.
    """
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    logo_size = int(canvas_size * 0.68)
    logo = get_base_logo(logo_size)
    offset = (canvas_size - logo_size) // 2
    canvas.paste(logo, (offset, offset), logo)
    return canvas

def create_legacy_icon(size):
    """
    Legacy icon (square / squircle launcher):
    Light theme background with centered ShieldOne logo.
    """
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    # Outer rounded background
    bg_mask = Image.new("L", (size, size), 0)
    bg_draw = ImageDraw.Draw(bg_mask)
    radius = int(size * 0.28)
    bg_draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    
    bg = Image.new("RGBA", (size, size), BG_COLOR)
    canvas.paste(bg, (0, 0), bg_mask)
    
    # Centered logo (80% of canvas)
    logo_size = int(size * 0.82)
    logo = get_base_logo(logo_size)
    offset = (size - logo_size) // 2
    canvas.paste(logo, (offset, offset), logo)
    return canvas

def create_round_icon(size):
    """
    Legacy circular icon:
    Circular light theme background with centered ShieldOne logo.
    """
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    # Circular background
    circle_mask = Image.new("L", (size, size), 0)
    cdraw = ImageDraw.Draw(circle_mask)
    cdraw.ellipse([0, 0, size - 1, size - 1], fill=255)
    
    bg = Image.new("RGBA", (size, size), BG_COLOR)
    canvas.paste(bg, (0, 0), circle_mask)
    
    # Centered logo (74% of canvas)
    logo_size = int(size * 0.74)
    logo = get_base_logo(logo_size)
    offset = (size - logo_size) // 2
    canvas.paste(logo, (offset, offset), logo)
    return canvas

def create_splash(width, height):
    """
    Native Android splash screen:
    Light theme background (#EEF1F7) with centered ShieldOne logo and subtle ambient glow.
    """
    canvas = Image.new("RGBA", (width, height), BG_COLOR)
    min_dim = min(width, height)
    logo_size = int(min_dim * 0.38)
    logo_size = max(100, min(logo_size, 400))
    
    logo = get_base_logo(logo_size)
    
    # Add subtle soft shadow behind the logo
    shadow_margin = int(logo_size * 0.15)
    shadow_canvas = Image.new("RGBA", (logo_size + shadow_margin * 2, logo_size + shadow_margin * 2), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(shadow_canvas)
    s_radius = int(logo_size * 0.28)
    s_draw.rounded_rectangle([shadow_margin, shadow_margin + 6, shadow_margin + logo_size, shadow_margin + logo_size + 6], radius=s_radius, fill=(38, 39, 230, 60))
    blurred_shadow = shadow_canvas.filter(ImageFilter.GaussianBlur(radius=8))
    
    s_x = (width - blurred_shadow.width) // 2
    s_y = (height - blurred_shadow.height) // 2
    canvas.paste(blurred_shadow, (s_x, s_y), blurred_shadow)
    
    l_x = (width - logo_size) // 2
    l_y = (height - logo_size) // 2
    canvas.paste(logo, (l_x, l_y), logo)
    return canvas.convert("RGB")

def main():
    print("Generating Android Launcher & Adaptive Icons...")
    # Density configurations: (folder, legacy_size, adaptive_size)
    densities = [
        ("mipmap-mdpi", 48, 108),
        ("mipmap-hdpi", 72, 162),
        ("mipmap-xhdpi", 96, 216),
        ("mipmap-xxhdpi", 144, 324),
        ("mipmap-xxxhdpi", 192, 432),
    ]
    
    for folder, legacy_size, adaptive_size in densities:
        dir_path = os.path.join(RES_DIR, folder)
        os.makedirs(dir_path, exist_ok=True)
        
        # 1. ic_launcher.png (legacy square/squircle)
        legacy_im = create_legacy_icon(legacy_size)
        legacy_im.save(os.path.join(dir_path, "ic_launcher.png"), "PNG")
        
        # 2. ic_launcher_round.png (legacy round)
        round_im = create_round_icon(legacy_size)
        round_im.save(os.path.join(dir_path, "ic_launcher_round.png"), "PNG")
        
        # 3. ic_launcher_foreground.png (adaptive foreground)
        fore_im = create_adaptive_foreground(adaptive_size)
        fore_im.save(os.path.join(dir_path, "ic_launcher_foreground.png"), "PNG")
        
        print(f"  ✓ {folder}: legacy={legacy_size}px, adaptive={adaptive_size}px")
        
    print("\nGenerating Android Splash Screens...")
    splash_configs = [
        ("drawable", 480, 320),
        ("drawable-port-mdpi", 320, 480),
        ("drawable-port-hdpi", 480, 800),
        ("drawable-port-xhdpi", 720, 1280),
        ("drawable-port-xxhdpi", 960, 1600),
        ("drawable-port-xxxhdpi", 1280, 1920),
        ("drawable-land-mdpi", 480, 320),
        ("drawable-land-hdpi", 800, 480),
        ("drawable-land-xhdpi", 1280, 720),
        ("drawable-land-xxhdpi", 1600, 960),
        ("drawable-land-xxxhdpi", 1920, 1280),
    ]
    
    for folder, w, h in splash_configs:
        dir_path = os.path.join(RES_DIR, folder)
        os.makedirs(dir_path, exist_ok=True)
        splash_im = create_splash(w, h)
        splash_im.save(os.path.join(dir_path, "splash.png"), "PNG")
        print(f"  ✓ {folder}/splash.png ({w}x{h})")

    print("\nAll Android branding assets successfully generated!")

if __name__ == "__main__":
    main()
