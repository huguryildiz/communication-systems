# Section 4.1: review of probability
part(1)
S = '4.1 · Review of probability'
opener('4.1', 'Review of probability', 'Events, random variables, the Gaussian density and its tail, two variables, and sums of many variables.',
       ['PS 5.1.1', 'PS 5.1.2', 'PS 5.1.3', 'PS 5.1.4', 'PS 5.1.5', 'PS 5.1.6'])

slide(S, 'Probability and conditional probability',
 cols(p('A random experiment has outcomes that cannot be predicted. The <b>sample space</b> $\\Omega$ holds every outcome. An <b>event</b> is a set of outcomes.')
      + p('A <b>probability</b> gives each event a number. Three axioms fix how these numbers behave.')
      + eq(r'0\le P(E)\le1,\qquad P(\Omega)=1,\qquad P\Bigl(\bigcup_iE_i\Bigr)=\sum_iP(E_i)', 'the events $E_i$ in the last axiom (finitely or countably many) are <b>disjoint</b>: no two share an outcome', size=36)
      + p('Often we learn that one event has happened. The <b>conditional probability</b> $P(E_1|E_2)$ is the probability of $E_1$ once we know that $E_2$ happened.')
      + eq(r'P(E_1|E_2)=\frac{P(E_1\cap E_2)}{P(E_2)},\qquad P(E_2)>0', 'knowing $E_2$ keeps only its outcomes; dividing by $P(E_2)$ makes them add to $1$ again', size=38),
      box('Independence', '<p>Two events are <b>independent</b> when knowing one does not change the probability of the other. Put $P(E_1|E_2)=P(E_1)$ into the definition and multiply by $P(E_2)$:</p>'
          + '<div class="M" style="font-size:34px">P(E_1\\cap E_2)=P(E_1)\\,P(E_2)</div>', 'green')
      + p('A first course in probability covers these ideas in full. This chapter uses only what noise and signals need.', 'tx sm', style='margin-top:18px'),
      '1fr', '600px', 48, 'start'),
 aside='PS 5.1.1 and PS 5.1.2.')

slide(S, 'Example: one throw of a die',
 cols(fig('die', 700, 440, 'One throw of a fair die. The odd outcomes $E_1$ are ringed. Given $E_2=\\{X>3\\}$, only $4$, $5$ and $6$ remain.'),
      p('Throw a fair die once and let $X$ be the number shown. Let $E_1=\\{1,3,5\\}$ (odd) and $E_2=\\{X>3\\}=\\{4,5,6\\}$.')
      + step(1, r'E_1\cap E_2=\{5\}\ \Rightarrow\ P(E_1\cap E_2)=\tfrac16', 'Only $5$ is odd and larger than $3$.', mt=6)
      + step(2, r'P(E_1|E_2)=\frac{1/6}{3/6}=\R{\tfrac13}', 'Divide by $P(E_2)=3/6$.')
      + step(3, r'P(E_1)\,P(E_2)=\tfrac12\cdot\tfrac12=\tfrac14\ne\tfrac16', 'Compare with the product of the two probabilities.')
      + p('$P(E_1|E_2)=\\tfrac13$ differs from $P(E_1)=\\tfrac12$. So the two events are <b>not independent</b>.', 'tx sm', style='margin-top:14px'),
      '700px', '1fr', 48),
 aside='PS 5.1.2. A small example of conditional probability and independence.')

slide(S, "Total probability and Bayes' rule",
 cols(p('A <b>partition</b> of $\\Omega$ is a finite or countable set of disjoint events $E_i$, each with $P(E_i)>0$, that together cover every outcome. Any event $E$ then splits into the disjoint pieces $E\\cap E_i$.')
      + step(1, r'P(E)=\sum_iP(E\cap E_i)=\sum_iP(E_i)\,P(E|E_i)', 'Total probability: the pieces are disjoint, so their probabilities add. Each piece is written by the conditional probability.', size=32, mt=4)
      + p("<b>Bayes' rule</b> turns a conditional probability round. It gives $P(E_j|E)$ from the $P(E|E_i)$, which are often the ones we know.", style='margin-top:12px')
      + step(2, r'P(E_j|E)=\frac{P(E_j\cap E)}{P(E)}=\frac{P(E_j)\,P(E|E_j)}{\sum_iP(E_i)\,P(E|E_i)}', 'The numerator uses the conditional probability in the other order; the denominator is Step 1. It needs $P(E)>0$.', size=32),
      fig('treeSym', 760, 400, 'A binary channel as a tree. The source sends $X=0$ or $1$; the channel flips bit $i$ with probability $\\epsilon_i$. Each path is one term of Step 1.')
      + p('<b>Example.</b> A source sends $1$ with probability $0.6$, and the channel delivers a $1$ correctly with probability $0.9$. Multiply along the branch: $P(X=1,\\,Y=1)=0.6\\times0.9=0.54$.', 'tx sm', style='margin-top:12px'),
      '1fr', '760px', 44, 'start'),
 aside='PS 5.1.2.')

G41 = 'Given $P(X=0)=0.4$ and $P(X=1)=0.6$. A $0$ is received as $1$ with probability $0.02$. A $1$ is received as $0$ with probability $0.05$.'
F41 = [('(a)', 'Find $P(Y=1)$.'), ('(b)', 'Find $P(X=1|Y=1)$.'), ('(c)', 'Find the error probability $P_e$.')]
example(S, 'Example 4.1: a binary channel', 'Example 4.1 · part 1 of 2', 'EXAMPLE 4.1', G41, F41, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Multiply along each path of the tree to get $P(X=x,\\,Y=y)$. Add the paths that end at $Y=1$.', 'tx sm')
 + step(1, r'P(Y=1|X=1)=1-0.05=0.95', 'A $1$ either arrives as $1$ or is flipped.', mt=4)
 + step(2, r'\begin{aligned}P(Y=1)&=P(X=0)\,P(Y=1|X=0)\\&\quad+P(X=1)\,P(Y=1|X=1)\\&=0.4\times0.02+0.6\times0.95\\&=0.008+0.570=\R{0.578}\end{aligned}', 'Total probability: two paths end at $Y=1$.', size=32),
 below=fig('treeEx', 600, 200, ''),
 aside='Example 4.1, part 1.')

example(S, 'Example 4.1: a binary channel', 'Example 4.1 · part 2 of 2', 'EXAMPLE 4.1', G41, F41, [1, 2],
 sol('SOLUTION (b), (c)')
 + step(3, r'\begin{aligned}P(X=1|Y=1)&=\frac{P(X=1)P(Y=1|X=1)}{P(Y=1)}\\&=\frac{0.570}{0.578}=\R{0.986}\end{aligned}', "Bayes' rule: the numerator is the one path from $X=1$ to $Y=1$.", mt=4, size=32)
 + step(4, r'\begin{aligned}P_e&=P(X=0)\,P(Y=1|X=0)+P(X=1)\,P(Y=0|X=1)\\&=0.008+0.6\times0.05=\R{0.038}\end{aligned}', 'An error is either path that changes the bit.', size=29)
 + p('<b>Check.</b> $P(Y=0)=0.392+0.030=0.422=1-0.578$. A received $1$ is wrong $1.4\\,\\%$ of the time.', 'tx sm', style='margin-top:6px')
 + err("Divide by $P(Y=1)=0.578$ in Bayes' rule, not by $P(X=1)=0.6$. The condition is $Y=1$."),
 below=fig('jointBars', 600, 200, ''),
 aside='Example 4.1, part 2. The red stems are the two ways a bit arrives wrong.')

slide(S, 'Random variables, CDF and PDF',
 cols(p('A <b>random variable</b> $X$ gives a number to each outcome. Its <b>cumulative distribution function</b> (CDF) is the probability that $X$ is at most $x$.')
      + eq(r'F_X(x)=P(X\le x)', 'it rises from $0$ to $1$ and never falls', size=40)
      + step(1, r'\begin{aligned}P(X\le b)&=P(X\le a)+P(a<X\le b)\\P(a<X\le b)&=F_X(b)-F_X(a)\end{aligned}', 'For $a<b$, the event $X\\le b$ splits into the disjoint events $X\\le a$ and $a<X\\le b$.', size=34, mt=6),
      p('A continuous variable has a <b>probability density function</b> (PDF), the slope of its CDF. A discrete variable takes separate values $x_i$ with a <b>probability mass function</b> (PMF) $p_i$.')
      + eq(r'\begin{aligned}f_X(x)&=\frac{\mathrm{d}F_X(x)}{\mathrm{d}x},\qquad\int_{-\infty}^{\infty}f_X(x)\,\mathrm{d}x=1\\p_i&=P(X=x_i)\end{aligned}', 'the total area is $F_X(\\infty)-F_X(-\\infty)=1-0=1$', size=36)
      + box('Mean and variance', '<p>The <b>mean</b> $m_X=E[X]$ is the average value of $X$, weighted by its probabilities or its density. The <b>variance</b> $\\sigma_X^2$ is the mean square spread about the mean; $\\sigma_X$ is the <b>standard deviation</b>.</p>', f=True),
      '1fr', '1fr', 56, 'start'),
 aside='PS 5.1.3.')

slide(S, 'Mean, variance and a binomial count',
 cols(eq(r'\begin{aligned}m_X=E[X]&=\int_{-\infty}^{\infty}x\,f_X(x)\,\mathrm{d}x\\\sigma_X^2&=E\big[(X-m_X)^2\big]\\&=E[X^2]-m_X^2\end{aligned}', 'expand the square: $E[X^2]-2m_XE[X]+m_X^2=E[X^2]-m_X^2$; a discrete variable uses $E[X]=\\sum_ix_ip_i$', size=36)
      + p('A count of bit errors is discrete. Send $5$ bits, each wrong with probability $0.2$, independently. The number of errors $X$ is <b>binomial</b>.', style='margin-top:10px')
      + eq(r'P(X=k)=\binom{5}{k}(0.2)^k(0.8)^{5-k},\quad k=0,\dots,5', '$k$ errors in given places: $(0.2)^k(0.8)^{5-k}$; there are $\\binom5k$ ways to place them', size=30)
      + p('<b>Example.</b> $F_X(1)=P(X=0)+P(X=1)=0.8^5+5(0.2)(0.8)^4=0.3277+0.4096=0.737$.', 'tx sm f'),
      fig('binPmf', 720, 270, 'The PMF of the number of bit errors in five bits.')
      + fig('binCdf', 720, 270, 'Its CDF. Every jump is the height of one stem of the PMF.', style='margin-top:8px'),
      '1fr', '720px', 44),
 aside='PS 5.1.3.')

slide(S, 'The Gaussian random variable and $Q(x)$',
 cols(p('The <b>Gaussian</b> random variable is the model for noise. Its density is a bell centred at the mean $m$, with a width set by the standard deviation $\\sigma$.')
      + eq(r'f_X(x)=\frac{1}{\sqrt{2\pi\sigma^2}}\,e^{-\frac{(x-m)^2}{2\sigma^2}}', 'written $\\mathcal N(m,\\sigma^2)$: mean $m$, variance $\\sigma^2$', size=42)
      + p('The Gaussian CDF has no closed form in elementary functions. Its tail is tabulated once, for $\\mathcal N(0,1)$, as the function $Q(x)$.')
      + eq(r'Q(x)=\frac{1}{\sqrt{2\pi}}\int_{x}^{\infty}e^{-t^2/2}\,\mathrm{d}t,\qquad Q(-x)=1-Q(x)', 'the density is even: the area above $-x$ equals the area below $x$, which is $1-Q(x)$', size=36)
      + p('The values of $Q$ used on these slides are given where they are used. They come from a table or a computer.', 'tx sm'),
      fig('gauss5', 760, 440, 'The density $\\mathcal N(2,1.5^2)$ with the tail above $x=5$ shaded. Its area is $Q\\big((5-2)/1.5\\big)=Q(2)=0.0228$.'),
      '1fr', '760px', 44),
 aside='PS 5.1.3. The normalisation of the density and the values of Q are stated without proof.')

slide(S, 'Standardising a Gaussian tail',
 cols(p('One substitution reduces the tail of $\\mathcal N(m,\\sigma^2)$ to $Q$. Start from the area above $x$.')
      + step(1, r'P(X>x)=\int_x^{\infty}\frac{1}{\sqrt{2\pi\sigma^2}}e^{-\frac{(u-m)^2}{2\sigma^2}}\,\mathrm{d}u', 'The definition: integrate the density above $x$.', mt=4, size=36)
      + step(2, r'=\int_{(x-m)/\sigma}^{\infty}\frac{1}{\sqrt{2\pi\sigma^2}}e^{-t^2/2}\,\sigma\,\mathrm{d}t', 'Put $t=(u-m)/\\sigma$, so $\\mathrm{d}u=\\sigma\\,\\mathrm{d}t$. The lower limit $u=x$ becomes $t=(x-m)/\\sigma$.', size=36)
      + step(3, r'=\frac{1}{\sqrt{2\pi}}\int_{(x-m)/\sigma}^{\infty}e^{-t^2/2}\,\mathrm{d}t=\R{Q\Bigl(\frac{x-m}{\sigma}\Bigr)}', 'The factor $\\sigma$ cancels the $\\sigma$ under the root.', size=36),
      box('Standardise', '<p>Subtract the mean, divide by the <b>standard deviation</b>, and read $Q$ at the result.</p>', 'green')
      + p('<b>Example.</b> $X\\sim\\mathcal N(0,4)$ has variance $4$, so $\\sigma=2$. Then $P(X>2)=Q\\big((2-0)/2\\big)=Q(1)=0.159$.', style='margin-top:20px')
      + err('Divide by $\\sigma$, not by $\\sigma^2$. The argument of $Q$ counts standard deviations.'),
      '1fr', '560px', 48, 'start'),
 aside='PS 5.1.3.')

G42 = 'A sensor voltage is $X\\sim\\mathcal N(2,9)$, in volts.'
F42 = [('(a)', 'Find $P(X>8)$.'), ('(b)', 'Find $P(-1<X<5)$.')]
example(S, 'Example 4.2: Gaussian probabilities', 'Example 4.2 · part 1 of 2', 'EXAMPLE 4.2', G42, F42, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Take $\\sigma$ as the square root of the variance. Write each event through $P(X>x)=Q\\big((x-m)/\\sigma\\big)$.', 'tx sm')
 + step(1, r'\sigma=\sqrt9=3\ \text{V}', 'The variance is $9$ V$^2$.', mt=4)
 + step(2, r'\begin{aligned}P(X>8)&=Q\Bigl(\frac{8-2}{3}\Bigr)=Q(2)\\&=\R{0.0228}\end{aligned}', 'Standardise; $Q(2)=0.02275$. About $2.3\\,\\%$ of the readings exceed $8$ V.')
 + err('Divide by $\\sigma=3$, not by the variance $9$. Dividing by $9$ gives $Q(0.67)=0.25$, eleven times too large.'),
 below=fig('exGaussT', 600, 200, ''),
 aside='Example 4.2, part 1. The red tail above 8 V starts two standard deviations above the mean.')

example(S, 'Example 4.2: Gaussian probabilities', 'Example 4.2 · part 2 of 2', 'EXAMPLE 4.2', G42, F42, [1],
 sol('SOLUTION (b)')
 + step(3, r'\begin{aligned}P(-1<X<5)&=P(X>-1)-P(X>5)\\&=Q\Bigl(\frac{-1-2}{3}\Bigr)-Q\Bigl(\frac{5-2}{3}\Bigr)\\&=Q(-1)-Q(1)\end{aligned}', 'The event $X>-1$ contains $X>5$; their difference is $-1<X\\le5$, and $P(X=5)=0$.', mt=4, size=34)
 + step(4, r'Q(-1)-Q(1)=1-2Q(1)=1-2(0.1587)=\R{0.683}', 'Use $Q(-x)=1-Q(x)$ to make the argument positive.', size=34)
 + p('<b>Check.</b> The band runs from $m-\\sigma=-1$ to $m+\\sigma=5$. Every Gaussian holds $68.3\\,\\%$ of its probability within one standard deviation of its mean.', 'tx sm', style='margin-top:12px'),
 below=fig('exGaussB', 600, 200, ''),
 aside='Example 4.2, part 2.')

slide(S, 'A function of a random variable (1/2)',
 cols(p('A random voltage often passes an amplifier with a gain and an offset. Then $Y=aX+b$, and we need the density of $Y$.')
      + p('Take $X$ with a density. Start from the CDF of $Y$ and rewrite the event in terms of $X$. Take $a>0$ first.')
      + step(1, r'\begin{aligned}F_Y(y)&=P(aX+b\le y)\\&=P\Bigl(X\le\frac{y-b}{a}\Bigr)=F_X\Bigl(\frac{y-b}{a}\Bigr)\end{aligned}', 'Subtract $b$, then divide by $a>0$. A positive divisor keeps the direction of the inequality.', size=36, mt=6),
      step(2, r'f_Y(y)=\frac{\mathrm{d}}{\mathrm{d}y}F_X\Bigl(\frac{y-b}{a}\Bigr)=\frac{1}{a}\,f_X\Bigl(\frac{y-b}{a}\Bigr)', 'The density is the derivative of the CDF. The chain rule: the inner function has slope $1/a$.', size=36, mt=4)
      + step(3, r'f_Y(y)=\R{\frac{1}{|a|}\,f_X\Bigl(\frac{y-b}{a}\Bigr)},\qquad a\ne0', 'For $a<0$ the inequality turns over: $F_Y(y)=1-F_X\\big((y-b)/a\\big)$. Its derivative carries $-1/a=1/|a|$.', size=36)
      + p('For a general function $g$ the same idea works: write the event $g(X)\\le y$ in terms of $X$. This course needs only the linear case.', 'tx sm', style='margin-top:12px'),
      '1fr', '1fr', 56, 'start'),
 aside='PS 5.1.4. Only the linear case is derived.')

slide(S, 'A function of a random variable (2/2)',
 cols(p('Now put the Gaussian density $\\mathcal N(m,\\sigma^2)$ in for $f_X$.')
      + step(4, r'\begin{aligned}f_Y(y)&=\frac{1}{|a|}\,\frac{1}{\sqrt{2\pi\sigma^2}}\,e^{-\frac{((y-b)/a-m)^2}{2\sigma^2}}\\&=\frac{1}{\sqrt{2\pi a^2\sigma^2}}\,e^{-\frac{(y-b-am)^2}{2a^2\sigma^2}}\end{aligned}', 'Move $|a|$ under the root as $a^2$, and use $\\big((y-b)/a-m\\big)^2=(y-b-am)^2/a^2$.', size=30, mt=4)
      + box('Gaussian in, Gaussian out', '<p>Step 4 is a Gaussian density: $Y\\sim\\mathcal N\\big(am+b,\\;a^2\\sigma^2\\big)$. For any $X$, $\\operatorname{VAR}(aX+b)=a^2\\operatorname{VAR}(X)$.</p>', 'green')
      + p('<b>Example.</b> $X\\sim\\mathcal N(1,4)$, $Y=-3X+2$: mean $-3(1)+2=-1$, variance $(-3)^2\\times4=36$, so $Y\\sim\\mathcal N(-1,36)$. A variance is never negative.', 'tx sm', style='margin-top:12px'),
      fig('linear', 720, 440, '$X\\sim\\mathcal N(0,1)$ (dashed) and $Y=2X+1$ (solid). The density moves to $1$, widens by $2$ and drops by $\\tfrac12$.'),
      '1fr', '720px', 44),
 aside='PS 5.1.4.')

slide(S, 'Two random variables',
 cols(p('Two random variables have a joint CDF $F_{X,Y}(x,y)=P(X\\le x,\\,Y\\le y)$. When a <b>joint density</b> exists, it is the mixed derivative of that CDF.')
      + eq(r'f_{X,Y}(x,y)=\frac{\partial^2F_{X,Y}(x,y)}{\partial x\,\partial y}', 'independent exactly when $f_{X,Y}(x,y)=f_X(x)\\,f_Y(y)$', size=38)
      + p('The <b>covariance</b> measures how $X$ and $Y$ move together about their means. The <b>correlation coefficient</b> $\\rho_{X,Y}$ scales it to lie between $-1$ and $1$ (for $\\sigma_X,\\sigma_Y>0$).')
      + eq(r'\begin{aligned}\operatorname{COV}(X,Y)&=E\big[(X-m_X)(Y-m_Y)\big]\\&=E[XY]-m_Xm_Y\\\rho_{X,Y}&=\frac{\operatorname{COV}(X,Y)}{\sigma_X\sigma_Y},\qquad|\rho_{X,Y}|\le1\end{aligned}', 'expand: cross terms give $-m_Xm_Y$ each, the constant $+m_Xm_Y$', size=32),
      p('$X$ and $Y$ are <b>uncorrelated</b> when $\\operatorname{COV}(X,Y)=0$. For pairwise uncorrelated $X_i$ the variance of a weighted sum adds:')
      + eq(r'\operatorname{VAR}\Bigl(\sum_ic_iX_i\Bigr)=\sum_ic_i^2\operatorname{VAR}(X_i)', 'the cross terms of the square are covariances, which are zero', size=32)
      + box('Uncorrelated and independent', '<p>Independent variables are uncorrelated, because then $E[XY]=E[X]E[Y]$. The converse fails in general. It holds for <b>jointly Gaussian</b> variables: every weighted sum $aX+bY$ is Gaussian.</p>', 'red')
      + p('<b>Example.</b> $X$, $Y$ independent with variances $4$ and $1$: $\\operatorname{VAR}(X-2Y)=4+(-2)^2(1)=8$.', 'tx sm', style='margin-top:6px'),
      '1fr', '1fr', 56, 'start'),
 aside='PS 5.1.5. |rho| <= 1 and the jointly Gaussian case are stated without proof.')

slide(S, 'Correlation in a scatter of samples',
 cols(fig('scatP', 760, 500, '$260$ draws of jointly Gaussian $(X,Y)$ with unit variances and $\\rho=0.6$. The cloud tilts up.'),
      fig('scatN', 760, 500, 'The same draws with $\\rho=-0.6$. The cloud tilts down. At $\\rho=0$ it would be round.'), '1fr', '1fr', 48)
 + p('A positive covariance means that large $X$ comes with large $Y$, on average. The sign of $\\rho$ gives the tilt; its size gives how narrow the cloud is.', style='margin-top:18px'),
 aside='PS 5.1.5. The jointly Gaussian density itself is not needed in this course.')

G43 = '$X\\sim\\mathcal N(2,1)$ and $Y\\sim\\mathcal N(-1,4)$ are independent. Let $Z=X+Y$ and $W=2X-Y$.'
F43 = [('(a)', 'Find $\\operatorname{COV}(W,Z)$.'), ('(b)', 'Find $\\rho_{W,Z}$.')]
example(S, 'Example 4.3: covariance of two sums', 'Example 4.3 · part 1 of 2', 'EXAMPLE 4.3', G43, F43, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Find the means and second moments of $X$ and $Y$. Expand $E[WZ]$ term by term and subtract the product of the means.', 'tx sm')
 + step(1, r'\begin{aligned}E[Z]&=2+(-1)=1,\qquad E[W]=2(2)-(-1)=5\\E[X^2]&=\operatorname{VAR}(X)+(E[X])^2=1+4=5\\E[Y^2]&=4+1=5,\qquad E[XY]=E[X]E[Y]=-2\end{aligned}', 'The mean of a sum is the sum of the means. Independence gives $E[XY]=E[X]E[Y]$.', mt=4, size=30)
 + step(2, r'\begin{aligned}E[WZ]&=E[2X^2+2XY-XY-Y^2]\\&=2E[X^2]+E[XY]-E[Y^2]=10-2-5=3\end{aligned}', 'Expand $(2X-Y)(X+Y)$ and average each term.', size=30),
 below=fig('covXY', 600, 200, ''),
 aside='Example 4.3, part 1. The cloud of (X, Y) has no tilt.')

example(S, 'Example 4.3: covariance of two sums', 'Example 4.3 · part 2 of 2', 'EXAMPLE 4.3', G43, F43, [0, 1],
 sol('SOLUTION (a), (b)')
 + step(3, r'\operatorname{COV}(W,Z)=E[WZ]-E[W]E[Z]=3-5\times1=\R{-2}', 'The definition, with the numbers of Steps 1 and 2.', mt=4, size=32)
 + step(4, r'\begin{aligned}\operatorname{VAR}(Z)&=1+4=5,\qquad\operatorname{VAR}(W)=2^2(1)+(-1)^2(4)=8\\\rho_{W,Z}&=\frac{-2}{\sqrt{5\times8}}=\R{-0.316}\end{aligned}', 'Independent terms add their variances, each times the square of its coefficient.', size=32)
 + p('<b>Check.</b> $|\\rho_{W,Z}|\\le1$. Also $E[W^2]=4E[X^2]-4E[XY]+E[Y^2]=20+8+5=33$, and $33-5^2=8$.', 'tx sm', style='margin-top:10px')
 + err('Use $E[WZ]-E[W]E[Z]=-2$, not $E[WZ]=3$, for the covariance. The product of the means, $5$, must be taken away.'),
 below=fig('covZW', 600, 200, ''),
 aside='Example 4.3, part 2. The cloud of (Z, W) tilts slightly down.')

example(S, 'Uncorrelated but not independent', 'Extra example', 'EXTRA EXAMPLE',
 '$X_1$ and $X_2$ are independent. Each is $+1$ or $-1$ with probability $\\tfrac12$. Let $U=X_1+X_2$ and $V=X_1-X_2$.',
 [('(a)', 'Find $\\operatorname{COV}(U,V)$.'), ('(b)', 'Decide whether $U$ and $V$ are independent.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'E[U]=0+0=0,\qquad E[V]=0-0=0', 'Each $X_i$ has mean $\\tfrac12(+1)+\\tfrac12(-1)=0$.', mt=0, size=34)
 + step(2, r'\operatorname{COV}(U,V)=E[UV]=E[X_1^2]-E[X_2^2]=1-1=\R{0}', '$(X_1+X_2)(X_1-X_2)=X_1^2-X_2^2$, and $X_i^2=1$ always.', size=34)
 + step(3, r'\begin{aligned}P(U=0)&=P(X_1\ne X_2)=\tfrac12,\qquad P(V=0)=\tfrac12\\P(U=0,\,V=0)&=0\ne\tfrac12\cdot\tfrac12\end{aligned}', '$U=0$ needs $X_1\\ne X_2$, but $V=0$ needs $X_1=X_2$. Both cannot happen.', size=34)
 + p('So $U$ and $V$ are uncorrelated and <b>not independent</b>. Knowing $U=0$ tells us $V=\\pm2$.', 'tx sm', style='margin-top:10px'),
 below=fig('ucdep', 600, 200, ''),
 aside='Extra example, new numbers. Uncorrelated does not imply independent for variables that are not jointly Gaussian.')

slide(S, 'Sums of random variables',
 cols(p('Noise is often a sum of many small independent effects. Take $n$ independent, identically distributed $X_i$, each with mean $m$ and finite variance $\\sigma^2$, and average them.')
      + step(1, r'Y=\frac1n\sum_{i=1}^nX_i,\qquad E[Y]=\frac1n\sum_{i=1}^nE[X_i]=m', 'The mean of a sum is the sum of the means.', size=30, mt=4)
      + step(2, r'\operatorname{VAR}(Y)=\frac{1}{n^2}\sum_{i=1}^n\operatorname{VAR}(X_i)=\frac{\sigma^2}{n}', 'Independent, so uncorrelated: use the variance of a sum with $c_i=1/n$.', size=30)
      + eq(r'\begin{aligned}&\lim_{n\to\infty}P\bigl(|Y-m|>\epsilon\bigr)=0\ \text{ for every }\epsilon>0\\&Y\approx\mathcal N\Bigl(m,\frac{\sigma^2}{n}\Bigr)\ \text{ for large } n\end{aligned}', '<b>law of large numbers</b>, then <b>central limit theorem</b>: $Y$ becomes close to Gaussian, whatever the density of each $X_i$', size=30),
      cols(fig('clt1', 380, 300, 'One uniform on $[0,1]$ and its Gaussian (dashed).'), fig('clt4', 380, 300, 'The average of $n=4$ uniforms: almost merged.'), gap=20)
      + box('Thermal noise is Gaussian', '<p>It is the sum of the currents of very many electrons. By the central limit theorem, a Gaussian model fits well.</p>', 'green')
      + p('<b>Example.</b> A uniform variable on $[0,1]$ has variance $\\int_0^1x^2\\,\\mathrm{d}x-\\big(\\tfrac12\\big)^2=\\tfrac1{12}$. The average of twelve has variance $\\tfrac1{12}/12=\\tfrac1{144}$.', 'tx sm', style='margin-top:12px'),
      '1fr', '780px', 40, 'start'),
 aside='PS 5.1.6. The law of large numbers and the central limit theorem are stated without proof.')

example(S, 'A uniform voltage through a gain', 'Extra example', 'EXTRA EXAMPLE',
 'A voltage $X$ is uniform on $[-1,3]$ V. It drives an amplifier with output $Y=2X-1$.',
 [('(a)', 'Find $m_X$, $\\sigma_X^2$ and $P(X>2)$.'), ('(b)', 'Find $m_Y$ and $\\sigma_Y^2$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'm_X=\int_{-1}^{3}\frac{x}{4}\,\mathrm{d}x=\Bigl[\frac{x^2}{8}\Bigr]_{-1}^{3}=\frac{9-1}{8}=\R{1\ \text{V}}', 'The density is flat with area $1$: $f_X(x)=\\tfrac14$ on $[-1,3]$, a width of $4$.', mt=0, size=30)
 + step(2, r'\begin{aligned}E[X^2]&=\int_{-1}^{3}\frac{x^2}{4}\,\mathrm{d}x=\Bigl[\frac{x^3}{12}\Bigr]_{-1}^{3}=\frac{27+1}{12}=\frac73\\\sigma_X^2&=\frac73-1^2=\R{\frac43\ \text{V}^2}\end{aligned}', 'Use $\\sigma_X^2=E[X^2]-m_X^2$.', size=30)
 + step(3, r'P(X>2)=\int_2^3\tfrac14\,\mathrm{d}x=\R{\tfrac14}', 'The area of the density above $2$.', size=30)
 + step(4, r'm_Y=2(1)-1=\R{1\ \text{V}},\qquad\sigma_Y^2=2^2\cdot\tfrac43=\R{\tfrac{16}{3}\ \text{V}^2}', 'Gain and offset: the mean follows $am+b$, the variance $a^2\\sigma^2$.', size=30),
 below=fig('unif', 600, 200, ''),
 aside='Extra example, new numbers.')

example(S, 'A bit in Gaussian noise', 'Extra example', 'EXTRA EXAMPLE',
 'A source sends $+1$ V or $-1$ V with probability $\\tfrac12$ each. Gaussian noise $N\\sim\\mathcal N(0,\\,0.16)$, independent of the symbol, is added. The receiver decides $+1$ when the received $r>0$.',
 [('(a)', 'Find $P(\\text{error}\\,|\\,+1\\text{ sent})$.'), ('(b)', 'Find the error probability $P_e$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\sigma=\sqrt{0.16}=0.4\ \text{V}', 'The noise variance is $0.16$ V$^2$.', mt=0, size=34)
 + step(2, r'\begin{aligned}P(r<0\,|\,+1)&=P(1+N<0)=P(N<-1)\\&=P(N>1)=Q\Bigl(\frac{1}{0.4}\Bigr)=Q(2.5)=\R{0.00621}\end{aligned}', 'The noise density is even, so the area below $-1$ equals the area above $1$. Standardise.', size=32)
 + step(3, r'P_e=\tfrac12Q(2.5)+\tfrac12Q(2.5)=\R{0.00621}', 'Total probability over the two symbols; by symmetry $-1$ gives the same error.', size=32)
 + err('Use $\\sigma=0.4$, not $0.16$, in $Q$. Dividing by the variance gives $Q(6.25)$, far too small.'),
 below=fig('bitNoise', 600, 200, ''),
 aside='Extra example, new numbers. It joins total probability and the Gaussian tail.')

tryit(S, 'Try it: probability on the course site',
 '<p><b>Laboratory: sums of random variables.</b> Pick a variable (uniform, Bernoulli or a die) and the number of terms $n$. Compare the distribution of the average and its tail with the Gaussian of the same mean and variance.</p>'
 '<p><b>Change:</b> raise $n$ from $1$ to $12$ and watch the tail approach $Q$.</p>',
 [('A binary channel', 'Example 4.1 by total probability and Bayes\' rule, then a million random bits.', '$P(Y=1)=0.578$, $P(X=1|Y=1)=0.986$, $P_e=0.038$'),
  ('Gaussian probabilities by integration', 'Integrates the density of $\\mathcal N(2,9)$ over each event of Example 4.2.', '$P(X>8)=0.0228$, $P(-1<X<5)=0.6827$, $P(|X-2|>6)=0.0455$'),
  ('The variance of an average', 'Averages $n$ uniforms on $[0,1]$ and compares with $1/(12n)$.', '$n=1$: $0.0833$; $n=4$: $0.0208$; $n=12$: $0.0069$')],
 aside='The laboratory runs on the course site. The Python programs run there; the MATLAB versions run in MATLAB.')
