import os
import json
import csv

# 🗂 폴더 경로 설정
strike_img_dir = r"data\101.야구 주요 규칙 판정 영상 데이터\3.개방데이터\1.데이터\Validation\01.원천데이터\VS_스트라익_볼_스트라익"
strike_json_dir = r"data\101.야구 주요 규칙 판정 영상 데이터\3.개방데이터\1.데이터\Validation\02.라벨링데이터\VL_스트라익_볼_스트라익"
ball_img_dir = r"data\101.야구 주요 규칙 판정 영상 데이터\3.개방데이터\1.데이터\Validation\01.원천데이터\VS_스트라익_볼_볼"
ball_json_dir = r"data\101.야구 주요 규칙 판정 영상 데이터\3.개방데이터\1.데이터\Validation\02.라벨링데이터\VL_스트라익_볼_볼"

# 📄 저장할 CSV 경로
output_csv = "strike_ball_data.csv"

# 📥 데이터 수집 함수
def collect_data(img_dir, json_dir, label):
    data = []
    print(f"📂 JSON 폴더: {json_dir}")
    try:
        json_files = os.listdir(json_dir)
    except Exception as e:
        print(f"❌ 폴더 열기 실패: {e}")
        return data

    print(f"🔍 총 {len(json_files)}개의 JSON 파일 확인 중...")
    
    for json_file in json_files:
        if json_file.endswith(".json"):
            try:
                json_path = os.path.join(json_dir, json_file)
                with open(json_path, "r", encoding="utf-8") as f:
                    content = json.load(f)
                    image_name = content["metaData"]["File_name"] + ".jpg"
                    image_path = os.path.join(img_dir, image_name)

                    if os.path.exists(image_path):
                        data.append([image_path, label])
                        print(f"✅ {image_name} 등록 완료")
                    else:
                        print(f"⚠️ 이미지 없음: {image_name}")
            except Exception as e:
                print(f"❌ JSON 파싱 오류 [{json_file}]: {e}")
    return data

# 📊 데이터 수집 실행
data_rows = []
data_rows += collect_data(strike_img_dir, strike_json_dir, 1)  # 스트라이크
data_rows += collect_data(ball_img_dir, ball_json_dir, 0)      # 볼

# 📁 CSV 파일로 저장
try:
    with open(output_csv, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["image_path", "label"])
        writer.writerows(data_rows)
    print(f"\n✅ 총 {len(data_rows)}개의 라벨링 이미지가 '{output_csv}'에 저장되었습니다.")
except Exception as e:
    print(f"❌ CSV 저장 실패: {e}")
