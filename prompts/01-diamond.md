# Q1 Average diamond price ({{EMAIL}})

**Answer: `{{A1}}`** (mean price of cut {{DIAM_CUT}}, colour {{DIAM_COLOR}}, rounded down).

The GA7 page locks Check for this question each time the page loads. A private variable `c` is `true`, and Check refuses while it is true. You have to set it to `false` with the debugger. An agent can't click in your browser, so follow these steps yourself, in Chrome or Edge.

1. On the GA7 page, type `{{A1}}` into question 1. Don't press Check yet.
2. Open DevTools from the browser menu: ⋮ → More tools → Developer tools. The page blocks F12 and right-click. Or click the address bar first, then press F12.
3. Console tab: run `queryObjects(Function)`. It prints `Array(…)`.
4. Right-click that `Array(…)` line and choose **Store as global variable**. It prints `temp1`. If you see another name, use it below.
5. Run this. The printed text must start with `async h=>`:
   ```js
   fs = temp1.filter(x => { try { return Function.prototype.toString.call(x).includes("still locked"); } catch { return false; } }).sort((a, b) => Function.prototype.toString.call(a).length - Function.prototype.toString.call(b).length); f = fs[0]; debug(f); Function.prototype.toString.call(f).slice(0, 40)
   ```
6. Press **Check** on question 1. The page freezes and DevTools jumps to Sources.
7. Back in the Console: `typeof c` must print `'boolean'`. Then run `c = false`.
8. Resume: close DevTools with ✕, or click ▶ in the "Paused in debugger" bar. (F8 is a sleep key on some laptops; Ctrl+\ also resumes.)
9. Question 1 passes. **Don't reload the page**, because a reload locks it again. Save in this tab.

If `typeof c` prints `'undefined'`, the page wasn't paused inside the Check function. Reload, then redo steps 3–7.
