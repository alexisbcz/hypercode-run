// Some lesson sources were authored as plain JS strings, so LaTeX escapes inside
// math spans were swallowed ("\beta" became a backspace + "eta", "\sqrt" became
// "sqrt"). This restores the most common commands inside $...$ / $$...$$ spans.
const CONTROL: Record<string, string> = { "\b": "\\b", "\t": "\\t", "\f": "\\f", "\v": "\\v", "\r": "\\r" };

const COMMANDS = [
  "alpha", "beta", "gamma", "delta", "epsilon", "varepsilon", "zeta", "eta", "theta", "vartheta", "iota", "kappa",
  "lambda", "mu", "nu", "xi", "pi", "rho", "sigma", "tau", "upsilon", "phi", "varphi", "chi", "psi", "omega",
  "Gamma", "Delta", "Theta", "Lambda", "Xi", "Pi", "Sigma", "Phi", "Psi", "Omega",
  "sqrt", "frac", "dfrac", "cdot", "cdots", "ldots", "times", "sum", "prod", "int", "oint", "partial", "nabla",
  "infty", "approx", "neq", "leq", "geq", "pm", "mp", "rightarrow", "leftarrow", "Rightarrow",
  "Leftrightarrow", "mapsto", "notin", "subset", "subseteq", "cup", "cap", "forall", "exists",
  "mathbb", "mathbf", "mathrm", "mathcal", "text", "hat", "bar", "vec", "dot", "ddot", "tilde", "overline",
  "left", "right", "langle", "rangle", "lfloor", "rfloor", "lceil", "rceil", "cos",
  "binom", "equiv", "pmod", "quad", "qquad", "hbar", "dagger", "otimes",
  "oplus", "propto", "sim", "circ", 
];
const CMD_RE = new RegExp(`(^|[^\\\\a-zA-Z])(${COMMANDS.sort((a, b) => b.length - a.length).join("|")})(?![a-zA-Z])`, "g");

function fixMath(src: string): string {
  let out = src.replace(/[\b\t\f\v\r]/g, (c) => CONTROL[c]);
  out = out.replace(CMD_RE, "$1\\$2");
  return out;
}

export function repairMath(markdown: string): string {
  if (!markdown.includes("$") && !/[\b\f\v]/.test(markdown)) return markdown;
  // Leave fenced and inline code untouched.
  const parts = markdown.split(/(```[\s\S]*?```|`[^`\n]*`)/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, block, inline) =>
        block !== undefined ? `$$${fixMath(block)}$$` : `$${fixMath(inline)}$`,
      );
    })
    .join("");
}
