# Hashed character n-grams feed W = A(buckets x d) . C(d x languages). Each n-gram uses two buckets.
# A is trained as -1, 0 or 1 and C as 81 levels, with quantisation in the loop.
# Training also learns from the answers of a large naive Bayes "teacher" that is never shipped.
import os
for k in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'VECLIB_MAXIMUM_THREADS'): os.environ[k] = '1'
import json, numpy as np, numba as nb, scipy.sparse as sp

@nb.njit
def feat(c, off, N, B, two):
    ind = []; ptr = [0]
    for i in range(len(off) - 1):
        for s in range(off[i], off[i + 1]):
            h = np.uint32(0)
            for n in range(N):
                if s + n >= off[i + 1]: break
                h = np.uint32((h ^ np.uint32(c[s + n])) * np.uint32(16777619))
                ind.append(np.int32((h ^ (h >> np.uint32(15))) % np.uint32(B)))
                if two: ind.append(np.int32((h ^ (h >> np.uint32(13))) * np.uint32(40503) % np.uint32(B)))
        ptr.append(len(ind))
    return np.array(ind, np.int32), np.array(ptr, np.int64)

def mat(T, N, B, two=True):
    T = [f' {t} ' for t in T]; off = np.cumsum([0] + [len(t) for t in T]); c = np.array([ord(x) for x in ''.join(T)], np.int64)
    ind, ptr = feat(c, off, N, B, two); M = sp.csr_matrix((np.ones(len(ind), np.float32), ind, ptr), (len(T), B)); M.sum_duplicates()
    return sp.diags((1 / np.sqrt(np.diff(ptr))).astype(np.float32)) @ M

def ternary(W):
    s = np.abs(W).mean() * 1.5; return np.clip(np.round(W / s), -1, 1), s

def levels81(C):
    s = np.abs(C).max() / 40; return np.round(C / s), s

def prime(B):
    B = int(B) | 1
    while any(B % k == 0 for k in range(3, int(B ** .5) + 1, 2)): B -= 2
    return B

def teacher(X, y, K):  # cross-fitted: each half is scored by counts from the other half
    M = mat(X, 5, 1048583, False); f = np.arange(len(y)) % 2; O = np.zeros((len(y), K), np.float32)
    for h in (0, 1):
        tr = f != h; Y = sp.csr_matrix((np.ones(tr.sum()), (y[tr], np.arange(tr.sum()))), (K, tr.sum()))
        P = np.asarray((Y @ M[tr]).todense()) + .02; P = np.log(P / P.sum(1, keepdims=True)); O[~tr] = M[~tr] @ P.T.astype(np.float32)
    Z = O * .5; Z -= Z.max(1, keepdims=True); Q = np.exp(Z); Q /= Q.sum(1, keepdims=True); return Q.astype(np.float32)

def fit(J, N, chars, epochs, mix, d=36, lr=.01, bs=512, seed=0):
    K = len(J['L']); y = np.array(J['y']); B = prime((chars - d * K) * 4 / d); TT = teacher(J['X'], y, K); X = mat(J['X'], N, B)
    r = np.random.default_rng(seed); A = r.normal(0, .3, (B, d)).astype(np.float32); C = r.normal(0, .5, (d, K)).astype(np.float32)
    P_ = [A, C]; M = [np.zeros_like(p) for p in P_]; U = [np.zeros_like(p) for p in P_]; st = 0; T = epochs * (len(y) // bs)
    while st < T:
        p = r.permutation(len(y))
        for i in range(len(y) // bs):
            b = p[i * bs:i * bs + bs]; xb = X[b]; st += 1; a_, c_ = A, C
            if st > T * .2:
                q1, s1 = ternary(A); q2, s2 = levels81(C); a_ = (q1 * s1).astype(np.float32); c_ = (q2 * s2).astype(np.float32)
            H = xb @ a_; Z = H @ c_; Z -= Z.max(1, keepdims=True); Q = np.exp(Z); Q /= Q.sum(1, keepdims=True)
            Q -= mix * TT[b]; Q[np.arange(bs), y[b]] -= 1 - mix; Q /= bs
            gs = [np.asarray(xb.T @ (Q @ c_.T).astype(np.float32)), H.T @ Q]; l = lr * (1 - st / T)
            for j in (0, 1):
                w, g = P_[j], gs[j]; M[j] *= .9; M[j] += .1 * g; U[j] *= .999; U[j] += .001 * g * g
                w -= l * (M[j] / (1 - .9 ** st)) / (np.sqrt(U[j] / (1 - .999 ** st)) + 1e-8)
    return ternary(A)[0].astype(np.int8), levels81(C)[0].astype(np.int8), B
