import { GithubAuthProvider, signInWithPopup, fetchSignInMethodsForEmail } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import styled from "styled-components";

// ✅ 로그인 폼과 동일한 폭과 정렬
const GithubBtn = styled.button`
    width: 100%;
    padding: 12px 0px;
    border: none;
    border-radius: 20px;
    font-size: 16px;
    font-weight: 600;
    color: black;
    background-color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;

    &:hover {
        opacity: 0.9;
    }

    svg {
        width: 20px;
        height: 20px;
    }
`;

export default function GithubButton() {
    const navigate = useNavigate();

    const handleGithubLogin = async () => {
        const provider = new GithubAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            const email = user.email;
            if (!email) throw new Error("GitHub에서 이메일을 가져오지 못했습니다.");

            const methods = await fetchSignInMethodsForEmail(auth, email);
            if (methods.length > 0 && !methods.includes("github.com")) {
                alert(`⚠️ 해당 이메일(${email})은 이미 다른 방법으로 가입되어 있습니다.`);
                return;
            }

            navigate("/");
        } catch (error) {
            console.error("❌ GitHub 로그인 오류:", error);
            if (error.code === "auth/account-exists-with-different-credential") {
                alert("⚠️ 이미 다른 방법으로 가입된 이메일입니다. 해당 방식으로 로그인해주세요.");
            } else {
                alert("❌ 로그인 중 오류가 발생했습니다.");
        }
        }
    };

    return (
        <GithubBtn onClick={handleGithubLogin}>
            <svg viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 0C3.58 0 0 3.58 0 8a8.004 8.004 0 005.47 7.59c.4.074.55-.174.55-.388 0-.19-.007-.693-.01-1.36-2.226.483-2.695-1.073-2.695-1.073-.364-.924-.89-1.17-.89-1.17-.727-.497.055-.487.055-.487.803.057 1.225.825 1.225.825.714 1.223 1.872.87 2.328.665.072-.517.28-.87.508-1.07-1.777-.2-3.644-.888-3.644-3.953 0-.873.31-1.588.823-2.148-.083-.202-.357-1.015.078-2.116 0 0 .672-.215 2.2.82A7.673 7.673 0 018 4.845a7.66 7.66 0 011.998.27c1.526-1.035 2.197-.82 2.197-.82.437 1.101.163 1.914.08 2.116.513.56.823 1.275.823 2.148 0 3.073-1.87 3.75-3.65 3.947.288.247.544.734.544 1.48 0 1.068-.01 1.93-.01 2.19 0 .216.148.465.552.386A8.005 8.005 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            GitHub 로그인
        </GithubBtn>
    );
}
