# Section 4.3: stationary processes and two processes
part(3)
S = '4.3 · Stationary processes and two processes'
opener('4.3', 'Stationary processes and two processes', 'Processes whose statistics do not change with time, time averages, and the correlation of two processes.', ['PS 5.2.2', 'PS 5.2.3'])

slide(S, 'Stationary processes',
 cols(p('Many processes look the same whatever time we start to watch them. Stationarity makes that precise.')
      + p('A process is <b>strict-sense stationary</b> when a shift $\\Delta$ of the time origin changes no joint distribution of its samples.')
      + eq(r'F_{X(t_1+\Delta),\dots,X(t_n+\Delta)}=F_{X(t_1),\dots,X(t_n)}\quad\text{for all }n\text{ and }\Delta', 'every joint distribution (here its CDF) must stay the same, which is hard to check', size=32)
      + p('A process is <b>wide-sense stationary</b> (WSS) when its mean is constant and its autocorrelation depends only on the time difference $\\tau$.')
      + eq(r'm_X(t)=m_X,\qquad R_X(t_1,t_2)=R_X(\tau),\quad\tau=t_1-t_2', size=38)
      + p('<b>Test.</b> Draw $R_X(t_1,t_1-\\tau)$ against $\\tau$ at two times $t_1$. Different curves rule out WSS; equal curves alone do not prove it.', 'tx sm')
      + p('<b>Example.</b> $\\cos(2\\pi t+\\Theta)$ with $\\Theta$ uniform on $[0,\\pi)$ has the mean $-\\tfrac2\\pi\\sin(2\\pi t)$, which changes with $t$. So it is not WSS.', 'tx sm'),
      fig('wss0', 720, 275, '$\\cos(2\\pi t+\\Theta)$, $\\Theta$ uniform on $[0,2\\pi)$: $t_1=0$ (solid) and $t_1=0.3$ s (dashed) agree.')
      + fig('wss1', 720, 275, '$A\\cos(2\\pi t)$, $A$ uniform on $[0,2]$: the two curves differ, so it is not WSS.', style='margin-top:6px'),
      '1fr', '720px', 44),
 aside='PS 5.2.2.')

slide(S, 'Properties of the autocorrelation',
 cols(p('The autocorrelation of a WSS process has three properties. Write it as $R_X(\\tau)=E[X(t+\\tau)X(t)]$.')
      + step(1, r'R_X(-\tau)=E[X(t-\tau)X(t)]=E[X(s)X(s+\tau)]=R_X(\tau)', 'Even: put $s=t-\\tau$. The two times differ by $\\tau$, and only the difference counts.', mt=4, size=32)
      + step(2, r'\begin{aligned}0&\le E\bigl[(X(t)\pm X(t+\tau))^2\bigr]\\&=E[X^2(t)]\pm2E[X(t)X(t+\tau)]+E[X^2(t+\tau)]\\&=2R_X(0)\pm2R_X(\tau)\end{aligned}', 'A mean square is never negative. The plus sign gives $R_X(\\tau)\\ge-R_X(0)$, the minus sign $R_X(\\tau)\\le R_X(0)$.', size=32)
      + step(3, r'|R_X(\tau)|\le R_X(0)=E[X^2(t)]=P_X', 'Largest at zero, and the value at zero is the power.', size=32),
      fig('acfProps', 720, 420, '$R_X(\\tau)=4e^{-2|\\tau|}$: even, largest at $\\tau=0$, and $R_X(0)=4$ is the power.')
      + p('<b>Example.</b> Which of $e^{-|\\tau|}$, $\\tau e^{-|\\tau|}$ and $1+\\sin\\tau$ can be the autocorrelation of a WSS process? $\\tau e^{-|\\tau|}$ is odd and $1+\\sin\\tau$ is not even. Only $e^{-|\\tau|}$ passes; its transform $2/(1+4\\pi^2f^2)\\ge0$ confirms it.', 'tx sm', style='margin-top:12px'),
      '1fr', '720px', 44, 'start'),
 aside='PS 5.2.2.')

slide(S, 'Cyclostationary processes',
 cols(p('A carrier with a fixed phase is not WSS: its statistics repeat with the carrier. A <b>cyclostationary</b> process has a mean and an autocorrelation that repeat in $t$ with a period $T_0$.')
      + eq(r'm_X(t+T_0)=m_X(t),\qquad R_X(t+\tau+T_0,\,t+T_0)=R_X(t+\tau,\,t)', size=32)
      + p('Take $X(t)=A\\cos(2\\pi f_0t)$ with a random amplitude $A$, and $T_0=1/f_0$.', 'tx sm')
      + step(1, r'R_X(t+\tau,t)=E[A^2]\cos\bigl(2\pi f_0(t+\tau)\bigr)\cos(2\pi f_0t)', 'Only $A$ is random; the cosines are fixed functions of time.', mt=4, size=30)
      + step(2, r'R_X(t+\tau,t)=\frac{E[A^2]}{2}\bigl[\cos(2\pi f_0\tau)+\cos\bigl(2\pi f_0(2t+\tau)\bigr)\bigr]', 'Product to sum. The second cosine depends on $t$, so the process is not WSS.', size=30)
      + step(3, r'\bar R_X(\tau)=\frac1{T_0}\int_0^{T_0}R_X(t+\tau,t)\,\mathrm{d}t=\R{\frac{E[A^2]}{2}\cos(2\pi f_0\tau)}', 'Average over one period: the term in $2t$ runs through two whole periods and averages to $0$.', size=30),
      fig('cyclo', 700, 400, '$R_X(t+\\tau,t)$ for $A\\cos(2\\pi t)$, $A$ uniform on $[0,2]$, at $\\tau=0.1$ s. It repeats every period. Dashed: its average, $\\tfrac23\\cos(0.2\\pi)=0.54$.')
      + p('<b>Example.</b> With $A$ uniform on $[0,2]$, $E[A^2]=\\tfrac43$. Then $\\bar R_X(0)=\\tfrac43\\cdot\\tfrac12=\\tfrac23$: the average power.', 'tx sm', style='margin-top:12px'),
      '1fr', '700px', 40, 'start'),
 aside='PS 5.2.2. A cyclostationary process is described by its autocorrelation averaged over one period.')

slide(S, 'Time averages and ergodicity',
 cols(p('In practice we see one sample function, not the ensemble. A <b>time average</b> uses that one sample function over all time.')
      + eq(r'\langle x(t)\rangle=\lim_{T\to\infty}\frac1T\int_{-T/2}^{T/2}x(t)\,\mathrm{d}t', 'an ensemble average uses all sample functions at one time; a time average uses one at all times', size=38)
      + p('A process is <b>ergodic in the mean</b> when the time average of each sample function equals the ensemble mean: $\\langle x(t)\\rangle=m_X$. Then one long record gives the mean.')
      + p('The random-phase sinusoid with $\\Theta$ uniform on $[0,2\\pi)$ is ergodic in the mean: each sample function is a cosine, which averages to $m_X=0$.', 'tx sm')
      + p('<b>Example.</b> $X(t)=A$ for all $t$, with $A$ uniform on $[0,2]$, is WSS with $m_X=E[A]=1$. A sample function with $A=a$ has the time average $a$, not $1$ in general. So it is <b>not</b> ergodic in the mean.', 'tx sm'),
      fig('erg0', 720, 275, 'One sample function of $\\cos(2\\pi t+\\Theta)$ and its running time average (violet), which tends to $m_X=0$.')
      + fig('erg1', 720, 275, 'Four sample functions of a random level $X(t)=A$. Each time average is its own level, not $E[A]=1$ (dashed).', style='margin-top:6px'),
      '1fr', '720px', 44),
 aside='PS 5.2.2. Two examples; there is no general test of ergodicity in this course.')

G46 = '$X(t)=2\\cos(20\\pi t+\\Theta)$, with $\\Theta$ one of $0$, $\\tfrac\\pi2$, $\\pi$, $\\tfrac{3\\pi}2$, each with probability $\\tfrac14$.'
F46 = [('(a)', 'Find $m_X(t)$ and $R_X(t_1,t_2)$.'), ('(b)', 'Decide whether $X(t)$ is WSS.'), ('(c)', 'Decide whether it is ergodic in the mean.')]
example(S, 'Example 4.6: a discrete random phase', 'Example 4.6 · part 1 of 2', 'EXAMPLE 4.6', G46, F46, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> The four phases give four sample functions. Each expectation is a sum of four terms, each weighted $\\tfrac14$.', 'tx sm')
 + step(1, r'\begin{aligned}m_X(t)&=\tfrac14\sum_{k=0}^{3}2\cos\bigl(\alpha+\tfrac{k\pi}{2}\bigr)\\&=\tfrac12(\cos\alpha-\sin\alpha-\cos\alpha+\sin\alpha)=\R{0}\end{aligned}', 'Write $\\alpha=20\\pi t$. The four phases give $\\cos\\alpha$, $-\\sin\\alpha$, $-\\cos\\alpha$ and $\\sin\\alpha$.', mt=4, size=31)
 + step(2, r'X(t_1)X(t_2)=2\cos(\alpha_1-\alpha_2)+2\cos(\alpha_1+\alpha_2+2\Theta)', 'Product to sum, with $\\alpha_i=20\\pi t_i$: $\\Theta$ moves into the second term only.', size=31),
 below=fig('exDiSf', 600, 200, ''),
 aside='Example 4.6, part 1. The four sample functions sum to 0 at every time.')

example(S, 'Example 4.6: a discrete random phase', 'Example 4.6 · part 2 of 2', 'EXAMPLE 4.6', G46, F46, [0, 1, 2],
 sol('SOLUTION (a), (b), (c)')
 + step(3, r'\begin{aligned}E[\cos(\beta+2\Theta)]&=\tfrac14\bigl[\cos\beta+\cos(\beta+\pi)\\&\qquad+\cos(\beta+2\pi)+\cos(\beta+3\pi)\bigr]=0\\R_X(t_1,t_2)&=2\cos(\alpha_1-\alpha_2)=\R{2\cos(20\pi\tau)}\end{aligned}', 'Write $\\beta=\\alpha_1+\\alpha_2$. The angle $2\\Theta$ takes $0$, $\\pi$, $2\\pi$, $3\\pi$, so the terms cancel in pairs.', mt=4, size=29)
 + step(4, r'\langle 2\cos(20\pi t+\theta_k)\rangle=0=m_X', 'A sinusoid averages to $0$ over its period, $0.1$ s, whatever its phase.', size=31)
 + p('$m_X=0$ and $R_X$ depends only on $\\tau$: <b>WSS</b>. Every time average is $m_X$: <b>ergodic in the mean</b>. <b>Check:</b> $R_X(0)=2=A^2/2$.', 'tx sm', style='margin-top:8px')
 + err('Use all four phases. With $\\Theta$ in $\\{0,\\pi\\}$ only, $E[\\cos(\\beta+2\\Theta)]=\\cos\\beta$: $R_X$ then depends on $t_1+t_2$ and the process is not WSS.'),
 below=fig('exDiR', 600, 200, ''),
 aside='Example 4.6, part 2.')

slide(S, 'Two random processes',
 cols(p('A receiver often handles two processes at once, such as a signal and a noise. Their <b>cross-correlation</b> measures how they move together.')
      + eq(r'R_{XY}(t_1,t_2)=E[X(t_1)Y(t_2)]', size=38)
      + p('Two processes are <b>jointly WSS</b> when each is WSS and $R_{XY}$ depends only on $\\tau=t_1-t_2$. Then $R_{XY}(\\tau)=E[X(t+\\tau)Y(t)]$.')
      + step(1, r'\begin{aligned}R_{XY}(-\tau)&=E[X(t-\tau)Y(t)]\\&=E[Y(s+\tau)X(s)]=R_{YX}(\tau)\end{aligned}', 'Put $s=t-\\tau$. A cross-correlation need not be even: reversing $\\tau$ swaps the two processes.', mt=4, size=32)
      + p('<b>Uncorrelated</b>: $R_{XY}(\\tau)=m_Xm_Y$. <b>Orthogonal</b>: $R_{XY}(\\tau)=0$.', 'tx sm'),
      p('Take $X(t)=\\cos(2\\pi t+\\Theta)$ and $Y(t)=\\sin(2\\pi t+\\Theta)$, sharing one phase $\\Theta$, uniform on $[0,2\\pi)$.', 'tx sm')
      + step(2, r'\begin{aligned}R_{XY}(\tau)&=E\bigl[\cos(2\pi(t+\tau)+\Theta)\sin(2\pi t+\Theta)\bigr]\\&=\tfrac12E\bigl[\sin(2\pi(2t+\tau)+2\Theta)\bigr]-\tfrac12\sin(2\pi\tau)\\&=\R{-\tfrac12\sin(2\pi\tau)}\end{aligned}', 'Use $\\cos a\\sin b=\\tfrac12[\\sin(a+b)-\\sin(a-b)]$; the term in $2\\Theta$ averages to $0$.', mt=4, size=28)
      + fig('cross', 720, 260, '$R_{XY}(\\tau)$ (solid) is the mirror image of $R_{YX}(\\tau)=\\tfrac12\\sin(2\\pi\\tau)$ (dashed).')
      + p('<b>Example.</b> $R_{XY}(0)=0$: a cosine and a sine of the same phase are orthogonal at one time.', 'tx sm', style='margin-top:8px'),
      '1fr', '760px', 40, 'start'),
 aside='PS 5.2.3.')

slide(S, 'The sum of two processes',
 cols(p('Noise is added to a signal, so we need the autocorrelation of a sum. Let $Z(t)=X(t)+Y(t)$, and write $X_i=X(t_i)$, $Y_i=Y(t_i)$.')
      + step(1, r'\begin{aligned}R_Z(t_1,t_2)&=E[(X_1+Y_1)(X_2+Y_2)]\\&=R_X+R_{XY}+R_{YX}+R_Y\end{aligned}', 'Expectation is linear, so each of the four products averages on its own.', mt=4, size=32)
      + box('Powers add', '<p>For uncorrelated WSS processes with zero mean, $R_{XY}=R_{YX}=0$, so $R_Z(\\tau)=R_X(\\tau)+R_Y(\\tau)$.</p>', 'green')
      + p('<b>Example.</b> Uncorrelated, zero mean, powers $3$ W and $2$ W: $R_Z(0)=3+2=5$ W.', 'tx sm', style='margin-top:12px'),
      p('A delayed copy is the opposite case. Take $Y(t)=X(t-0.1)$ with $X(t)=\\cos(2\\pi t+\\Theta)$, $\\Theta$ uniform on $[0,2\\pi)$, so $R_X(\\tau)=\\tfrac12\\cos(2\\pi\\tau)$.', 'tx sm')
      + step(2, r'\begin{aligned}R_{XY}(\tau)&=E[X(t+\tau)X(t-0.1)]=R_X(\tau+0.1)\\R_{YX}(\tau)&=R_X(\tau-0.1)\end{aligned}', 'The two times differ by $\\tau+0.1$.', mt=4, size=30)
      + step(3, r'R_Z(0)=2R_X(0)+2R_X(0.1)=1+\cos(0.2\pi)=\R{1.81}', 'Without the cross terms it would be $2R_X(0)=1$.', size=30)
      + fig('sumAcf', 720, 260, 'The full $R_Z(\\tau)$ (violet) peaks at $1.81$. Without the cross terms (red, dashed) the peak is $1$.'),
      '1fr', '760px', 40, 'start'),
 aside='PS 5.2.3.')

G47 = '$Z(t)=X\\cos(50\\pi t)+Y\\sin(50\\pi t)$. $X$ and $Y$ have zero mean and variance $4$, and they are uncorrelated.'
F47 = [('(a)', 'Find $m_Z(t)$ and $R_Z(t_1,t_2)$.'), ('(b)', 'Decide whether $Z(t)$ is WSS.')]
example(S, 'Example 4.7: a quadrature sum', 'Example 4.7 · part 1 of 2', 'EXAMPLE 4.7', G47, F47, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> The cosine and sine are fixed functions of time, so only $X$ and $Y$ are averaged. Uncorrelated with zero means gives $E[XY]=0$; each second moment is the variance, $4$.', 'tx sm')
 + step(1, r'm_Z(t)=E[X]\cos(50\pi t)+E[Y]\sin(50\pi t)=\R{0}', 'Take the mean of each term.', mt=4, size=32)
 + step(2, r'\begin{aligned}R_Z(t_1,t_2)&=E[X^2]c_1c_2+E[XY](c_1s_2+s_1c_2)+E[Y^2]s_1s_2\\&=4(c_1c_2+s_1s_2)\end{aligned}', 'Write $c_i=\\cos(50\\pi t_i)$, $s_i=\\sin(50\\pi t_i)$ and expand $(Xc_1+Ys_1)(Xc_2+Ys_2)$.', size=30),
 below=fig('exQuSf', 600, 200, ''),
 aside='Example 4.7, part 1. Each sample function is a sinusoid of random height and phase.')

example(S, 'Example 4.7: a quadrature sum', 'Example 4.7 · part 2 of 2', 'EXAMPLE 4.7', G47, F47, [0, 1],
 sol('SOLUTION (a), (b)')
 + step(3, r'R_Z(t_1,t_2)=4\cos\bigl(50\pi(t_1-t_2)\bigr)=\R{4\cos(50\pi\tau)}', 'Use $\\cos a\\cos b+\\sin a\\sin b=\\cos(a-b)$. The absolute time drops out.', mt=4, size=32)
 + p('$m_Z=0$ and $R_Z$ depends only on $\\tau$: $Z(t)$ is <b>WSS</b> with power $R_Z(0)=4$.', 'tx sm', style='margin-top:10px')
 + p('<b>Check.</b> $E[Z^2(t)]=4\\cos^2(50\\pi t)+4\\sin^2(50\\pi t)=4$ at every $t$.', 'tx sm')
 + err('Check that the two variances are equal before calling $Z(t)$ WSS. With $4$ and $1$, $R_Z=2.5\\cos(50\\pi\\tau)+1.5\\cos\\bigl(50\\pi(t_1+t_2)\\bigr)$, which is not WSS.'),
 below=fig('exQuR', 600, 180, 'Unequal variances $4$ and $1$: the curves at $t_1=0$ and $10$ ms differ.'),
 aside='Example 4.7, part 2. The figure uses unequal variances 4 and 1: the curves at t1 = 0 and 10 ms differ.')

GXC = '$X(t)$ is WSS, zero mean, $R_X(\\tau)=2e^{-1000|\\tau|}$. $\\Theta$ is uniform on $[0,2\\pi)$, independent of $X(t)$. $X_1(t)=X(t)\\cos(2\\pi f_ct+\\Theta)$, $X_2(t)=X(t)\\sin(2\\pi f_ct+\\Theta)$, $f_c=10$ kHz.'
example(S, 'A process on two carriers in quadrature', 'Extra example', 'EXTRA EXAMPLE', GXC,
 [('(a)', 'Find $R_{X_1X_2}(\\tau)$.'), ('(b)', 'Are $X_1(t)$, $X_2(t)$ orthogonal at one time?')], [0, 1],
 sol('SOLUTION')
 + step(1, r'R_{X_1X_2}(\tau)=E[X(t+\tau)X(t)]\;E\bigl[\cos(\phi+2\pi f_c\tau)\sin\phi\bigr]', 'Write $\\phi=2\\pi f_ct+\\Theta$. $X(t)$ and $\\Theta$ are independent, so the expectation splits.', mt=0, size=30)
 + step(2, r'E\bigl[\cos(\phi+2\pi f_c\tau)\sin\phi\bigr]=\tfrac12E\bigl[\sin(2\phi+2\pi f_c\tau)\bigr]-\tfrac12\sin(2\pi f_c\tau)=-\tfrac12\sin(2\pi f_c\tau)', 'Use $\\cos a\\sin b=\\tfrac12[\\sin(a+b)-\\sin(a-b)]$. The term in $2\\Theta$ averages to $0$.', size=26)
 + step(3, r'R_{X_1X_2}(\tau)=-\tfrac12R_X(\tau)\sin(2\pi f_c\tau)=\R{-e^{-1000|\tau|}\sin(2\pi\,10^4\,\tau)}', 'Put in $R_X(\\tau)=2e^{-1000|\\tau|}$.', size=30)
 + p('At $\\tau=0$ the sine is $0$, so $E[X_1(t)X_2(t)]=0$: <b>orthogonal</b> at one time. It is also $0$ at $\\tau=k/(2f_c)=50k\\ \\mu$s for integer $k$; elsewhere the two are correlated.', 'tx sm', style='margin-top:8px')
 + err('Keep the order of the definition. With $E[X_1(t)X_2(t+\\tau)]$ the sign of the sine flips: that is $R_{X_1X_2}(-\\tau)$.'),
 below=fig('xcs', 600, 180, ''),
 aside='Extra example, new numbers. The cross-correlation of a process on a cosine and on a sine carrier.')

example(S, 'Stationary but not ergodic', 'Extra example', 'EXTRA EXAMPLE',
 '$X(t)=C+\\cos(2\\pi t+\\Theta)$. $C$ is uniform on $[0,2]$, $\\Theta$ is uniform on $[0,2\\pi)$, and the two are independent.',
 [('(a)', 'Find $m_X$ and $R_X(\\tau)$; decide whether $X(t)$ is WSS.'), ('(b)', 'Find the time average of one sample function; decide whether $X(t)$ is ergodic in the mean.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'm_X=E[C]+E[\cos(2\pi t+\Theta)]=1+0=\R{1}', 'The midpoint of $[0,2]$ is $1$; the random-phase cosine has mean $0$.', mt=0, size=32)
 + step(2, r'R_X(\tau)=E[C^2]+\tfrac12\cos(2\pi\tau)=\R{\tfrac43+\tfrac12\cos(2\pi\tau)}', 'Expand; the cross terms hold $E[C]\\,E[\\cos(\\cdot+\\Theta)]=0$. $E[C^2]=\\tfrac43$ as in Example 4.5. So $X(t)$ is <b>WSS</b>.', size=32)
 + step(3, r'\langle c+\cos(2\pi t+\theta)\rangle=c+0=c', 'A sample function with $C=c$ is a constant plus a cosine; the cosine averages to $0$.', size=32)
 + p('The time average is $c$, which is not $m_X=1$ unless $c=1$. So $X(t)$ is WSS and <b>not ergodic in the mean</b>.', 'tx sm', style='margin-top:10px'),
 aside='Extra example, new numbers. Stationarity does not imply ergodicity.')

example(S, 'Two stationary processes, not jointly stationary', 'Extra example', 'EXTRA EXAMPLE',
 '$X(t)=\\cos(2\\pi t+\\Theta)$ and $Y(t)=\\cos(4\\pi t+\\Theta)$, $t$ in seconds, with one phase $\\Theta$ uniform on $[0,2\\pi)$.',
 [('(a)', 'Show that each process is WSS.'), ('(b)', 'Find $R_{XY}(t+\\tau,t)$ and decide whether they are jointly WSS.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'R_X(\tau)=\tfrac12\cos(2\pi\tau),\qquad R_Y(\tau)=\tfrac12\cos(4\pi\tau)', 'Each is a random-phase sinusoid of amplitude $1$ (Example 4.4): zero mean, $R$ a function of $\\tau$ only.', mt=0, size=32)
 + step(2, r'\begin{aligned}R_{XY}(t+\tau,t)&=E\bigl[\cos(2\pi(t+\tau)+\Theta)\cos(4\pi t+\Theta)\bigr]\\&=\tfrac12\cos\bigl(2\pi(\tau-t)\bigr)+\tfrac12E\bigl[\cos\bigl(2\pi(3t+\tau)+2\Theta\bigr)\bigr]\end{aligned}', 'Product to sum: the difference of the angles is $2\\pi(\\tau-t)$, the sum holds $2\\Theta$.', size=30)
 + step(3, r'R_{XY}(t+\tau,t)=\R{\tfrac12\cos\bigl(2\pi(\tau-t)\bigr)}', 'The term in $2\\Theta$ averages to $0$. What remains depends on $t$.', size=32)
 + p('Each process is WSS, but $R_{XY}$ depends on $t$: they are <b>not jointly WSS</b>. Two sinusoids of different frequencies drift in phase against each other.', 'tx sm', style='margin-top:8px'),
 aside='Extra example, new numbers. Joint stationarity needs more than each process being WSS.')

tryit(S, 'Try it: stationary processes on the course site',
 '<p><b>Laboratory: time and ensemble averages.</b> Pick a process and one of its sample functions. Average it over time, and compare with the ensemble mean and autocorrelation.</p>'
 '<p><b>Change:</b> switch from the random phase to the random level and see the time average stop matching $m_X$.</p>',
 [('A test for wide-sense stationarity', '$R_X(t_1,t_1-\\tau)$ of $2\\cos(20\\pi t+\\Theta)$ at three $t_1$, $\\tau=10$ ms.', 'four phases: $1.618$ at all three; two phases: $3.236$, $1.000$, $-0.382$'),
  ('A time average against an ensemble mean', 'One sample function of the random phase and of the random level, averaged over $100$ s.', 'random level: time average $0.400$, $m_X=1.000$'),
  ('The power of a sum with cross terms', '$X(t)=\\cos(2\\pi t+\\Theta)$ plus its copy delayed by $0.1$ s.', '$R_Z(0)=1.809$; without the cross terms $1.000$')],
 aside='The laboratory runs on the course site. The Python programs run there; the MATLAB versions run in MATLAB.')
