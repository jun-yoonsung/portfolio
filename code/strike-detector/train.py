import pandas as pd
import tensorflow as tf
import numpy as np
from PIL import Image
from sklearn.model_selection import train_test_split

# 📄 CSV 불러오기
df = pd.read_csv("strike_ball_data.csv")

# 🔽 이미지 3000장만 무작위 샘플링
df = df.sample(n=3000, random_state=42)

# 🖼 이미지 전처리 함수 (Pillow 사용)
def load_image(image_path, target_size=(224, 224)):
    try:
        with Image.open(image_path) as img:
            img = img.convert("RGB")  # 3채널 고정
            img = img.resize(target_size)
            img = np.array(img) / 255.0  # 정규화
            return img
    except Exception as e:
        print(f"❌ 이미지 로딩 예외: {image_path} ({e})")
        return None

# 🧺 이미지와 라벨 리스트 생성
images = []
labels = []

print("📥 이미지 로딩 중...")
for idx, row in df.iterrows():
    img_path = row['image_path']
    img = load_image(img_path)

    if img is None:
        print(f"❌ 이미지 로딩 실패: {img_path}")
    else:
        images.append(img)
        labels.append(row['label'])

print(f"✅ 총 {len(images)}개의 이미지 로딩 완료")

# 🧮 numpy 배열 변환 (float32로 메모리 절약)
X = np.array(images, dtype=np.float32)
y = np.array(labels)

# ⚠️ 데이터가 없을 경우 종료
if len(X) == 0:
    print("🚫 에러: 로딩된 이미지가 없습니다. 이미지 경로와 파일 유무를 다시 확인해주세요.")
    exit()

# 🔀 학습/검증 데이터 분할
X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42)

# 🧠 CNN 모델 정의
model = tf.keras.Sequential([
    tf.keras.layers.Conv2D(32, (3,3), activation='relu', input_shape=(224, 224, 3)),
    tf.keras.layers.MaxPooling2D(2,2),
    tf.keras.layers.Conv2D(64, (3,3), activation='relu'),
    tf.keras.layers.MaxPooling2D(2,2),
    tf.keras.layers.Flatten(),
    tf.keras.layers.Dense(64, activation='relu'),
    tf.keras.layers.Dense(1, activation='sigmoid')  # 이진 분류
])

# ⚙️ 컴파일
model.compile(optimizer='adam',
            loss='binary_crossentropy',
            metrics=['accuracy'])

# 🏋️ 학습
print("🚀 학습 시작!")
model.fit(X_train, y_train,
        validation_data=(X_val, y_val),
        epochs=10,
        batch_size=32)

# 💾 모델 저장
model.save("strike_classifier_model.h5")
print("✅ 학습 완료 및 모델 저장 완료")
