import pandas as pd
import tensorflow as tf
import numpy as np
from PIL import Image

# 🔓 CSV 파일에서 하나의 이미지 경로 로딩
df = pd.read_csv("strike_ball_data.csv")

# ✅ 예측할 데이터 하나 선택 (예: 첫 번째 행)
row = df.sample(1).iloc[0] # 또는 df.iloc[0] 으로 랜덤 선택 가능
image_path = row["image_path"]
true_label = row["label"]

# 🧠 모델 불러오기
model = tf.keras.models.load_model("strike_classifier_model.h5")

# 이미지 전처리 함수
def load_image(path, target_size=(224, 224)):
    try:
        img = Image.open(path).convert("RGB")
        img = img.resize(target_size)
        img = np.array(img) / 255.0
        return np.expand_dims(img, axis=0)
    except Exception as e:
        print(f"❌ 이미지 로딩 오류: {e}")
        return None

# 예측
img = load_image(image_path)
if img is not None:
    prediction = model.predict(img)[0][0]
    predicted_label = "스트라이크" if prediction >= 0.5 else "볼"
    actual_label = "스트라이크" if true_label == 1 else "볼"

    print(f"📸 이미지 경로: {image_path}")
    print(f"✅ 실제 라벨: {actual_label}")
    print(f"🤖 예측 결과: {predicted_label} ({prediction:.4f})")
else:
    print("🚫 이미지 로딩 실패")
