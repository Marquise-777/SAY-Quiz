export default function SetupNotice() {
  return (
    <div className="card notice">
      <h3>Firebase is not configured yet</h3>
      <p>
        Copy <code>.env.local.example</code> to <code>.env.local</code>, fill in your Firebase web config, then restart{" "}
        <code>npm run dev</code>. See <code>FIREBASE_SETUP.md</code> for the step-by-step guide.
      </p>
    </div>
  );
}
