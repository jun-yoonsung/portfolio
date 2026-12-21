import pandas as pd
import numpy as np
import tensorflow as tf
from PIL import Image
from sklearn.model_selection import train_test_split

# CSV 불러오기 + 샘플 줄이기 (학습과 동일하게)
df = pd.read_csv("strike_ball_data.csv")
df = df.sample(n=3000, random_state=42)

# 이미지 전처리 함수
def load_image(image_path, target_size=(224, 224)):
    try:
        with Image.open(image_path) as img:
            img = img.convert("RGB")
            img = img.resize(target_size)
            img = np.array(img) / 255.0
            return img
    except:
        return None

# 이미지/라벨 로딩
images = []
labels = []
for _, row in df.iterrows():
    img = load_image(row['image_path'])
    if img is not None:
        images.append(img)
        labels.append(row['label'])

# numpy 배열로 변환
X = np.array(images, dtype=np.float32)
y = np.array(labels)

# 학습/검증 데이터 분할
X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42)

# 모델 불러오기
model = tf.keras.models.load_model("strike_classifier_model.h5")

# 평가
loss, accuracy = model.evaluate(X_val, y_val)
print(f"\n📊 모델 평가 결과:")
print(f"정확도 (val_accuracy): {accuracy:.4f}")
print(f"손실값 (val_loss): {loss:.4f}")
