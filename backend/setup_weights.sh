#!/usr/bin/env bash
# Downloads MobileNetV2 ImageNet weights (alpha=0.35) and the ImageNet
# class-index file from GitHub mirrors, for environments where
# storage.googleapis.com (Keras's default weight host) isn't reachable.
#
# If you have normal, unrestricted internet access, you don't need this
# script at all - just let Keras auto-download with
# MobileNetV2(weights="imagenet") (default alpha=1.0, better accuracy)
# and delete the local-loading logic in ml/predict.py.
set -e
DIR="$(dirname "$0")/ml/weights"
mkdir -p "$DIR"

echo "Downloading MobileNetV2 (alpha=0.35, 224x224) ImageNet weights..."
curl -sL "https://github.com/JonathanCMitchell/mobilenet_v2_keras/releases/download/v1.1/mobilenet_v2_weights_tf_dim_ordering_tf_kernels_0.35_224.h5" \
  -o "$DIR/mobilenet_v2_0.35_224.h5"

echo "Downloading ImageNet class index..."
curl -sL "https://raw.githubusercontent.com/raghakot/keras-vis/master/resources/imagenet_class_index.json" \
  -o "$DIR/imagenet_class_index.json"

echo "Done. Files in $DIR:"
ls -la "$DIR"
