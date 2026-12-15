export const metadata = { title: "Terms" };

const SECTIONS = [
  ["Who can use VEYRA", "You must be 18 or older. By creating an account you confirm that you are."],
  ["Not financial advice", "Ideas, comments and risk checks are opinions and automated signals. They are not advice. A token showing no warnings is not a safe token. Crypto is risky and you can lose all the money you put in."],
  ["You control your trades", "VEYRA never holds your funds or private keys and never trades for you. Swaps are quoted and routed by Jupiter and approved by you in your own wallet. You are responsible for every transaction you sign, and for network and swap fees."],
  ["Third-party data", "Market data comes from CoinGecko and may be delayed, incomplete or wrong. Swap quotes can change before a trade lands."],
  ["Your content", "You are responsible for what you post. Do not post anything illegal, misleading, or meant to pump a token you hold without saying so. We may remove content or accounts that break these rules."],
  ["No guarantees", "VEYRA is an early product provided as is, without warranties. It may change, break or go offline."],
  ["Changes", "We may update these terms. Continuing to use VEYRA after a change means you accept it."],
];

export default function Terms() {
  return (
    <article className="space-y-6">
      <h1 className="text-3xl font-semibold">Terms</h1>
      <p className="text-sm text-muted">Last updated 15 December 2026.</p>
      {SECTIONS.map(([title, text]) => (
        <section key={title} className="space-y-1">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="max-w-lg text-muted">{text}</p>
        </section>
      ))}
    </article>
  );
}
