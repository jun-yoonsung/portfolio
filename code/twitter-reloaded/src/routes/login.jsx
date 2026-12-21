import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import {
  Form,
  Input,
  Switcher,
  Wrapper,
} from "../components/auth-components";
import GithubButton from "../components/github-btn";
import styled from "styled-components";

// ✅ 제목 스타일 수정: 글자 잘림 방지
const Title = styled.h1`
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 20px;
  white-space: nowrap;
  overflow: visible;
  line-height: 1.2; /* g, y, p 같은 글자가 잘리지 않도록 설정 */
  text-align: center;
`;

export default function Login() {
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onChange = (e) => {
    const {
      target: { name, value },
    } = e;
    if (name === "email") {
      setEmail(value);
    } else if (name === "password") {
      setPassword(value);
    }
  };

  const getFriendlyErrorMessage = (code) => {
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
        return "비밀번호가 일치하지 않습니다.";
      case "auth/user-not-found":
        return "등록되지 않은 이메일입니다.";
      case "auth/invalid-email":
        return "이메일 형식이 올바르지 않습니다.";
      default:
        return "로그인에 실패했습니다. 다시 시도해주세요.";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isLoading || email === "" || password === "") return;

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/");
    } catch (e) {
      if (e instanceof FirebaseError) {
        console.error("❌ Firebase 로그인 에러:", e.code);
        const message = getFriendlyErrorMessage(e.code);
        setError(message);
        alert(message);
      } else {
        console.error("❌ 일반 로그인 에러:", e);
        setError("알 수 없는 오류가 발생했습니다.");
        alert("알 수 없는 오류가 발생했습니다.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Wrapper>
      <Title>Login into Coding Book</Title>
      <Form onSubmit={onSubmit}>
        <Input
          onChange={onChange}
          name="email"
          value={email}
          placeholder="Email"
          type="email"
          required
        />
        <Input
          onChange={onChange}
          value={password}
          name="password"
          placeholder="Password"
          type="password"
          required
        />
        <Input
          type="submit"
          value={isLoading ? "Loading..." : "로그인"}
        />
      </Form>
      <GithubButton />
      <Switcher>
        계정이 없으신가요? <Link to="/create-account">계정 생성 →</Link>
      </Switcher>
    </Wrapper>
  );
}
