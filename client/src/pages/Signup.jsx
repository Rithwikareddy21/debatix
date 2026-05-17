import { SignUp } from "@clerk/clerk-react";

function Signup() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <SignUp afterSignUpUrl="/dashboard" />
      </div>
    </div>
  );
}

export default Signup;