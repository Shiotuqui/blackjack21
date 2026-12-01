export const DISCLAIMER =
  "Practice tool for learning blackjack strategy. No real money. Card counting knowledge doesn't guarantee winnings.";

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <footer className={`px-4 py-4 text-center text-xs text-white/72 ${className}`}>
      <p>{DISCLAIMER}</p>
      <p className="mt-1 hidden lg:block">Keys: H hit · S stand · D double · P split · Enter deal · ? hint · C count</p>
    </footer>
  );
}
