import { SignIn } from "@clerk/clerk-react";

function Login() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <SignIn afterSignInUrl="/dashboard" />
      </div>
    </div>
  );
}

export default Login;