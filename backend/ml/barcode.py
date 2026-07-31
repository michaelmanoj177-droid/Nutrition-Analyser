"""
Server-side barcode decode fallback using pyzbar + OpenCV.

The primary path (per the spec) is client-side scanning with
html5-qrcode in the browser, which sends the already-decoded numeric
barcode straight to POST /api/barcode - no image processing needed
server-side for that flow. This module exists for the alternate path:
if the client instead uploads a photo of a barcode/product, we decode
it here rather than requiring the client library.
"""
import cv2

try:
    from pyzbar import pyzbar
    HAS_PYZBAR = True
except Exception:
    pyzbar = None
    HAS_PYZBAR = False



def decode_barcode_from_image(image_path: str) -> str | None:
    if not HAS_PYZBAR or not pyzbar:
        return None
    img = cv2.imread(image_path)
    if img is None:
        return None
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    decoded = pyzbar.decode(gray)
    if not decoded:
        # retry on the original color image - pyzbar sometimes does better
        decoded = pyzbar.decode(img)
    if not decoded:
        return None
    return decoded[0].data.decode("utf-8")

