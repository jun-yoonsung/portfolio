import pandas as pd
import numpy as np
import tensorflow as tf
from PIL import Image
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay, classification_report
import matplotlib.pyplot as plt

# CSV 로드
df = pd.read_csv("strike_ball_data.csv")
df = df.sample(n=3000, random_state=42)

# 이미지 전처리 함수
def load_image(path, target_size=(224, 224)):
    try:
        img = Image.open(path).convert("RGB")
        img = img.resize(target_size)
        img = np.array(img) / 255.0
        return img
    except:
        return None

# 이미지 및 라벨 로딩
images = []
labels = []
for _, row in df.iterrows():
    img = load_image(row['image_path'])
    if img is not None:
        images.append(img)
        labels.append(row['label'])

X = np.array(images, dtype=np.float32)
y = np.array(labels)

# 데이터 분할
X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42)

# 모델 정의
model = tf.keras.Sequential([
    tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
    tf.keras.layers.MaxPooling2D(2, 2),
    tf.keras.layers.Flatten(),
    tf.keras.layers.Dense(64, activation='relu'),
    tf.keras.layers.Dense(1, activation='sigmoid')
])

model.compile(optimizer='adam',
              loss='binary_crossentropy',
              metrics=['accuracy'])

# 학습
history = model.fit(X_train, y_train, validation_data=(X_val, y_val), epochs=10, batch_size=32)

# 정확도 시각화
plt.plot(history.history['accuracy'], label='Train Accuracy')
plt.plot(history.history['val_accuracy'], label='Val Accuracy')
plt.title("Model Accuracy")
plt.xlabel("Epoch")
plt.ylabel("Accuracy")
plt.legend()
plt.grid(True)
plt.show()

# 손실 시각화
plt.plot(history.history['loss'], label='Train Loss')
plt.plot(history.history['val_loss'], label='Val Loss')
plt.title("Model Loss")
plt.xlabel("Epoch")
plt.ylabel("Loss")
plt.legend()
plt.grid(True)
plt.show()

# 예측 및 혼동 행렬
y_pred = (model.predict(X_val) >= 0.5).astype(int)
cm = confusion_matrix(y_val, y_pred)
disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=["볼", "스트라이크"])
disp.plot(cmap='Blues')
plt.title("Confusion Matrix")
plt.grid(False)
plt.show()

# 정량 지표 출력
print("\n\U0001F4CA Classification Report:")
print(classification_report(y_val, y_pred, target_names=["볼", "스트라이크"]))
