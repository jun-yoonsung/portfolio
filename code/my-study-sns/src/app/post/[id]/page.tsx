"use client";

import MainLayout from "@/component/MainLayout"; // 경로 수정
import { useAuth, Post, Review } from "@/contexts/AuthContext";
import { useParams, useRouter } from "next/navigation";
import React, { useState, useMemo, useEffect } from "react";
import { HiDotsVertical } from "react-icons/hi";
import { IoClose, IoSettingsOutline, IoLinkOutline } from "react-icons/io5";
import { MdOutlineManageAccounts } from "react-icons/md";
import { FaGithub, FaComment } from "react-icons/fa";
import { SiNaver } from "react-icons/si";

// ▼▼▼ Answer 타입 (이전과 동일) ▼▼▼
interface Answer {
  id: string;
  author: string;
  major: string; // 답변자 전공
  text: string;
  createdAt: string;
  isAdopted: boolean;
}

// ▼▼▼ 예시 답변 데이터 (이전과 동일) ▼▼▼
const mockAnswers: Answer[] = [
  { id: "ans1", author: "박해커", major: "정보보호", text: "useState 훅을 사용하시면 됩니다. React 공식 문서를 참고해보세요.", createdAt: "3시간 전", isAdopted: false },
  { id: "ans2", author: "김코딩", major: "컴퓨터과학", text: "질문자님의 코드를 보니 useEffect의 의존성 배열에 문제가 있는 것 같습니다.", createdAt: "2시간 전", isAdopted: false },
];

// --- 답변 관련 컴포넌트들 ---
const AnswerForm: React.FC<{ onSubmit: (text: string) => void }> = ({ onSubmit }) => {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSubmit(text);
      setText("");
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows={4}
        placeholder="답변을 입력하세요..."
      />
      <div className="text-right mt-2">
        <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
          답변 등록
        </button>
      </div>
    </form>
  );
};

const AnswerItem: React.FC<{ answer: Answer; onAdopt: (id: string) => void; }> = ({ answer, onAdopt }) => {
  return (
    <div className={`p-4 border rounded-lg ${answer.isAdopted ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2 mb-2">
          {/* 가짜 프로필 이미지 */}
          <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0"></div>
          <div>
            <span className="font-semibold text-gray-900 dark:text-gray-100">{answer.author}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">({answer.major})</span>
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">{answer.createdAt}</span>
          </div>
        </div>
        {answer.isAdopted && <span className="text-sm font-bold text-green-600 dark:text-green-400 flex-shrink-0">채택된 답변</span>}
      </div>
      <p className="text-gray-800 dark:text-gray-200 ml-10">{answer.text}</p>
      {!answer.isAdopted && (
        <div className="text-right mt-2">
          <button onClick={() => onAdopt(answer.id)} className="text-sm font-semibold text-blue-600 hover:underline">
            채택하기
          </button>
        </div>
      )}
    </div>
  );
};

// --- 모달 컴포넌트들 ---
const ReviewModal: React.FC<{ onClose: () => void; onSubmit: (review: Review) => void; }> = ({ onClose, onSubmit }) => {
  const [scores, setScores] = useState({ accuracy: 0, clarity: 0, depth: 0 });
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    if (Object.values(scores).some(s => s === 0)) {
      console.warn("모든 항목 점수 필요");
      return;
    }
    onSubmit({ scores, comment });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">리뷰 작성</h2>
          <button onClick={onClose}><IoClose size={24} /></button>
        </div>
        {Object.keys(scores).map(key => (
          <div key={key} className="mb-3">
            <label className="capitalize text-gray-700 dark:text-gray-300">{key}</label>
            <input type="number" min="1" max="5" 
                   onChange={(e) => setScores(s => ({ ...s, [key]: Number(e.target.value) }))} 
                   className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
          </div>
        ))}
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
          placeholder="추가 코멘트 (선택 사항)"
        />
        <div className="text-right mt-4">
          <button onClick={handleSubmit} className="px-6 py-2 bg-blue-600 text-white rounded-lg">제출</button>
        </div>
      </div>
    </div>
  );
};

const ReportModal: React.FC<{ onClose: () => void; onSubmit: (reason: string) => void; }> = ({ onClose, onSubmit }) => {
  const [reason, setReason] = useState("");
  const reasons = ["스팸/홍보", "욕설/비방", "잘못된 정보", "기타"];

  const handleSubmit = () => {
    if (!reason) {
      console.warn("신고 사유 필요");
      return;
    }
    onSubmit(reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">게시글 신고</h2>
          <button onClick={onClose}><IoClose size={24} /></button>
        </div>
        <div className="space-y-2">
          {reasons.map(r => (
            <label key={r} className="flex items-center gap-2">
              <input type="radio" name="reason" value={r} onChange={(e) => setReason(e.target.value)} />
              {r}
            </label>
          ))}
        </div>
        {reason === "기타" && (
          <textarea
            className="w-full p-2 border rounded mt-2 dark:bg-gray-700 dark:border-gray-600"
            placeholder="구체적인 사유를 입력하세요."
            onChange={(e) => setReason(e.target.value)}
          />
        )}
        <div className="text-right mt-4">
          <button onClick={handleSubmit} className="px-6 py-2 bg-red-600 text-white rounded-lg">신고하기</button>
        </div>
      </div>
    </div>
  );
};

// ▼▼▼ [신규] 로그인 확인 모달 ▼▼▼
const LoginConfirmModal: React.FC<{ onClose: () => void; onConfirm: () => void; }> = ({ onClose, onConfirm }) => {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-full max-w-sm shadow-xl">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">로그인 필요</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          이 기능을 사용하려면 로그인이 필요합니다.
          <br />
          로그인 페이지로 이동하시겠습니까?
        </p>
        <div className="flex justify-end gap-3">
          <button 
            onClick={onClose} 
            className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            취소
          </button>
          <button 
            onClick={onConfirm}
            className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            로그인
          </button>
        </div>
      </div>
    </div>
  );
};

// ▼▼▼ [수정] '로그인' 버튼 클릭 시 부모의 핸들러 호출 ▼▼▼
const LoginToAnswerButton: React.FC<{ onLoginClick: () => void }> = ({ onLoginClick }) => {
  return (
    <div className="text-center"> 
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">답변을 작성하려면 로그인이 필요합니다.</h3>
      <p className="text-gray-500 dark:text-gray-400 mt-2">커뮤니티에 참여하여 지식을 나눠주세요.</p>
      <button 
        onClick={onLoginClick} // 부모로부터 받은 onClick 핸들러 사용
        className="mt-4 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
      >
        로그인
      </button>
    </div>
  );
};


// --- 메인 페이지 컴포넌트 ---
export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter(); // router 인스턴스
  const { posts, solvePost, addReview, addNotification, reportPost, isLoggedIn } = useAuth();
  
  const post = posts.find(p => p.id === params.id);
  
  const [answers, setAnswers] = useState(mockAnswers);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false); // [신규] 로그인 확인 모달 상태

  const handleAnswerSubmit = (text: string) => {
    const newAnswer: Answer = {
      id: `ans${Date.now()}`,
      author: "나 (가짜)", // 실제로는 로그인 유저
      major: "컴퓨터학부", // 실제로는 로그인 유저 전공
      text,
      createdAt: "방금 전",
      isAdopted: false
    };
    setAnswers(prev => [...prev, newAnswer]);
    addNotification(`'${post?.title}' 글에 새 답변이 달렸습니다.`);
  };

  const handleAdopt = (answerId: string) => {
    const adoptedAnswer = answers.find(a => a.id === answerId);
    if (!post || !adoptedAnswer) return;

    setAnswers(prev =>
      prev.map(ans =>
        ans.id === answerId ? { ...ans, isAdopted: true } : { ...ans, isAdopted: false }
      )
    );
    solvePost(post.id, adoptedAnswer.text);
    addNotification(`'${post.title}' 글의 답변이 채택되었습니다.`);
  };

  const sortedAnswers = useMemo(() => {
    return [...answers].sort((a, b) => {
      if (a.isAdopted) return -1;
      if (b.isAdopted) return 1;
      return 0;
    });
  }, [answers]);

  const handleReviewSubmit = (review: Review) => {
    if (!post) return;
    addReview(post.id, review);
  };

  const handleReportSubmit = (reason: string) => {
    if (!post) return;
    reportPost(post.id, reason);
    addNotification("신고가 접수되었습니다.");
  };

  // ▼▼▼ [수정] 로그인 안 된 상태면 '로그인 확인 모달' 표시 ▼▼▼
  const handleProtectedAction = (action: () => void) => {
    if (!isLoggedIn) {
      setIsLoginModalOpen(true); // 직접 이동 대신 모달 열기
    } else {
      action();
    }
  };

  // [신규] 로그인 모달 확인 버튼 핸들러
  const handleLoginConfirm = () => {
    setIsLoginModalOpen(false);
    router.push('/login');
  };

  if (!post) {
    return <MainLayout><div className="p-5 text-center">게시물을 찾을 수 없습니다.</div></MainLayout>;
  }

  return (
    <MainLayout>
      <div className="bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto p-4 sm:p-8">
          {/* --- 게시글 상단 --- */}
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="bg-gray-200 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full dark:bg-gray-700 dark:text-gray-300">{post.tag}</span>
                <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-gray-100">{post.title}</h1>
              </div>
              <button className="p-2 text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                <HiDotsVertical size={20} />
              </button>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 dark:border-gray-700 pb-4 mb-6 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0"></div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{post.author}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{post.major}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {(typeof post.createdAt === 'string') ? post.createdAt : post.createdAt.toLocaleString('ko-KR')}
                  </p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-sm text-gray-500 dark:text-gray-400">유용도 점수</span>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{post.usefulScore.toFixed(1)}</p>
              </div>
            </div>

            {/* --- 게시글 본문 --- */}
            <div 
              className="prose prose-lg dark:prose-invert max-w-none" 
              dangerouslySetInnerHTML={{ __html: post.text }}
            ></div>
          </div>

          {/* --- 리뷰 / 신고 버튼 --- */}
          <div className="my-8 flex justify-center gap-4">
            <button 
              onClick={() => handleProtectedAction(() => setIsReviewModalOpen(true))}
              className="px-6 py-2 border border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
            >
              리뷰하기
            </button>
            <button 
              onClick={() => handleProtectedAction(() => setIsReportModalOpen(true))}
              className="px-6 py-2 border border-red-600 text-red-600 font-semibold rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              신고하기
            </button>
          </div>

          {/* ▼▼▼ 답변 섹션 (수정됨) ▼▼▼ */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-8">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">{answers.length}개의 답변</h2>
            
            <div className="space-y-4 mb-6">
              {sortedAnswers.map(answer => (
                <AnswerItem key={answer.id} answer={answer} onAdopt={handleAdopt} />
              ))}
            </div>
            
            {isLoggedIn ? (
              <AnswerForm onSubmit={handleAnswerSubmit} />
            ) : (
              // [수정] onLoginClick prop 전달
              <LoginToAnswerButton onLoginClick={() => setIsLoginModalOpen(true)} /> 
            )}
          </div>
          {/* ▲▲▲ 답변 섹션 (수정됨) ▲▲▲ */}

        </div>
      </div>
      
      {/* --- 모달 --- */}
      {isReviewModalOpen && (
        <ReviewModal 
          onClose={() => setIsReviewModalOpen(false)} 
          onSubmit={handleReviewSubmit} 
        />
      )}
      {isReportModalOpen && (
        <ReportModal 
          onClose={() => setIsReportModalOpen(false)} 
          onSubmit={handleReportSubmit} 
        />
      )}
      {/* [신규] 로그인 확인 모달 렌더링 */}
      {isLoginModalOpen && (
        <LoginConfirmModal
          onClose={() => setIsLoginModalOpen(false)}
          onConfirm={handleLoginConfirm}
        />
      )}
    </MainLayout>
  );
}

