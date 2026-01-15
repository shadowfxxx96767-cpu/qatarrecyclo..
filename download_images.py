# download_images.py - AUTO-DOWNLOAD RECYCLING IMAGES
import requests
import os
from PIL import Image
from io import BytesIO

# Create folders
folders = ['plastic', 'paper', 'glass', 'electronics', 'metal']
for folder in folders:
    os.makedirs(f'images/{folder}', exist_ok=True)
    os.makedirs(f'labels/{folder}', exist_ok=True)

# Keywords for each category (more specific = better)
KEYWORDS = {
    'plastic': [
        'plastic bottle recycling', 'empty plastic bottle', 'plastic water bottle',
        'soda bottle', 'plastic container', 'plastic cup', 'plastic bag',
        'shampoo bottle', 'detergent bottle', 'plastic packaging'
    ],
    'paper': [
        'paper recycling', 'cardboard box', 'newspaper stack', 'magazine pile',
        'paper bag', 'office paper', 'notebook', 'book recycling',
        'cardboard recycling', 'paper waste'
    ],
    'glass': [
        'glass bottle recycling', 'empty glass bottle', 'wine bottle',
        'beer bottle', 'glass jar', 'mason jar', 'glass recycling bin',
        'broken glass', 'glass container'
    ],
    'electronics': [
        'old laptop recycling', 'broken smartphone', 'electronic waste',
        'computer recycling', 'TV recycling', 'keyboard recycling',
        'battery recycling', 'electronic device recycling'
    ],
    'metal': [
        'aluminum can recycling', 'soda cans', 'metal can', 'tin can',
        'scrap metal', 'metal recycling', 'empty cans', 'beer cans'
    ]
}

def download_from_unsplash(keyword, category, count=10):
    """Download images from Unsplash (free stock photos)"""
    # Unsplash API (register at unsplash.com/developers for free key)
    ACCESS_KEY = "_p_P3GjkiG-12FSEihlReTI26JJGUKoV9BrpOAbQujw"  # Get free key from unsplash.com
    
    url = "https://api.unsplash.com/search/photos"
    params = {
        'query': keyword,
        'per_page': count,
        'client_id': ACCESS_KEY
    }
    
    try:
        response = requests.get(url, params=params)
        data = response.json()
        
        for i, photo in enumerate(data.get('results', [])):
            img_url = photo['urls']['regular']
            img_response = requests.get(img_url)
            
            # Save image
            filename = f"images/{category}/{category}_{keyword.replace(' ', '_')}_{i}.jpg"
            with open(filename, 'wb') as f:
                f.write(img_response.content)
            
            print(f"✓ Downloaded: {filename}")
            
    except Exception as e:
        print(f"✗ Failed to download {keyword}: {e}")

def download_from_google(keyword, category, count=10):
    """Alternative: Download from Google Images (requires manual approval)"""
    print(f"Please manually download {count} images of '{keyword}'")
    print(f"Save to: images/{category}/")
    print("Google Images URL: https://images.google.com/search?q=" + keyword.replace(' ', '+'))
    input("Press Enter when done...")

# MAIN DOWNLOAD SCRIPT
print("🚀 STARTING IMAGE DOWNLOAD FOR RECYCLING AI TRAINING")
print("=" * 50)

for category, keywords in KEYWORDS.items():
    print(f"\n📦 DOWNLOADING {category.upper()} IMAGES...")
    print("-" * 30)
    
    for keyword in keywords[:3]:  # Use first 3 keywords per category
        print(f"  Searching: {keyword}")
        
        # Try Unsplash first
        download_from_unsplash(keyword, category, count=5)
        
        # If Unsplash fails, use manual Google method
        # download_from_google(keyword, category, count=5)

print("\n" + "=" * 50)
print("✅ DOWNLOAD COMPLETE!")
print(f"Total images downloaded:")
for category in folders:
    count = len(os.listdir(f'images/{category}'))
    print(f"  • {category}: {count} images")