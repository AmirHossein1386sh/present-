export const PAPER = {
  faTitle: 'ساخت دوقلوی دیجیتال برای بهینه‌سازی شبکه با استفاده از شبکه‌های عصبی گرافی',
  enTitle: 'Building a Digital Twin for Network Optimization Using Graph Neural Networks',
  authors:
    'Miquel Ferriol-Galmés, José Suárez-Varela, Jordi Paillissé, Xiang Shi, Shihan Xiao, Xiangle Cheng, Pere Barlet-Ros, Albert Cabellos-Aparicio',
  venue: 'Computer Networks, Volume 217, 2022, Article 109329',
  doi: '10.1016/j.comnet.2022.109329',
  received: '22 December 2021 · Revised 20 July 2022 · Accepted 25 August 2022',
  presenters: ['امیرحسین موسیوند', 'محمد حسام کسائیان'],
  date: '1405/09/25',
};

/** Table 1 (a): seen topologies. MAPE, MSE, MAE, R² — exact values as printed. */
export const TABLE1A = {
  caption: 'Table 1(a) — NSFNET و GEANT (دیده‌شده در آموزش)',
  rows: [
    { model: 'MLP', nsfnet: ['0.46', '4.23', '0.779', '−0.158'], geant: ['0.358', '1.114', '0.303', '−0.039'] },
    { model: 'RouteNet', nsfnet: ['0.667', '4.366', '0.847', '−0.193'], geant: ['0.581', '1.172', '0.336', '−0.093'] },
    { model: 'TwinNet', nsfnet: ['0.033', '0.077', '0.06', '0.978'], geant: ['0.039', '0.028', '0.034', '0.973'], best: true },
  ],
};

/** Table 1 (b): GBN, never seen in training. */
export const TABLE1B = {
  caption: 'Table 1(b) — GBN (دیده‌نشده در آموزش)',
  rows: [
    { model: 'MLP', values: ['0.874', '3.093', '0.537', '−0.078'] },
    { model: 'RouteNet', values: ['0.533', '3.124', '0.523', '−0.089'] },
    { model: 'TwinNet', values: ['0.034', '0.067', '0.046', '0.976'], best: true },
  ],
};

/** Table 2 — 106 Topology Zoo networks. */
export const TABLE2 = [
  { model: 'MLP', mape: '0.852', mse: '16.864', mae: '0.336', r2: '−0.174' },
  { model: 'RouteNet', mape: '0.643', mse: '14.44', mae: '0.322', r2: '−0.006' },
  { model: 'TwinNet', mape: '0.038', mse: '0.476', mae: '0.0258', r2: '0.966', best: true },
];

/** Table 3 — Topology Zoo with realistic traffic. */
export const TABLE3 = [
  { model: 'MLP', mape: '0.758', mse: '13.32', mae: '0.299', r2: '0.071' },
  { model: 'RouteNet', mape: '0.686', mse: '14.48', mae: '0.351', r2: '−0.008' },
  { model: 'TwinNet', mape: '0.071', mse: '0.104', mae: '0.028', r2: '0.992', best: true },
];

/** Table 4 — budget-constrained link placement (delay in the paper's own units). */
export const TABLE4 = [
  { tm: 'TM1', link: '(6,16)', prev: 0.446, next: 0.259, red: 41.9 },
  { tm: 'TM2', link: '(8,13)', prev: 0.508, next: 0.303, red: 40.3 },
  { tm: 'TM3', link: '(7,15)', prev: 0.409, next: 0.239, red: 41.5 },
  { tm: 'TM4', link: '(6,14)', prev: 0.499, next: 0.253, red: 49.3 },
  { tm: 'TM5', link: '(7,15)', prev: 0.551, next: 0.322, red: 41.5 },
  { tm: 'TM6', link: '(6,16)', prev: 0.458, next: 0.209, red: 54.3 },
  { tm: 'TM7', link: '(5,12)', prev: 0.419, next: 0.251, red: 40.1 },
  { tm: 'TM8', link: '(6,14)', prev: 0.59, next: 0.312, red: 47.1 },
];

/** Table 5 — real testbed. */
export const TABLE5 = { mape: '0.063', mse: '2.30 × 10⁻⁹', mae: '1.45 × 10⁻⁵', r2: '0.915' };

export type CdfSeries = { name: string; color: string; mu: number; sigma: number; dash?: string };

/** Schematic error distributions; only the annotated MAPE values are from the paper. */
export const fig3Series: CdfSeries[] = [
  { name: 'بار کم — MAPE ۲۱٪', color: '#53d6d0', mu: 21, sigma: 15 },
  { name: 'بار متوسط — ۰٫۸٪ افت بسته', color: '#8499ff', mu: 37, sigma: 22 },
  { name: 'بار بالا — ۱٫۳٪ افت بسته (~۵۰٪)', color: '#e4ad70', mu: 50, sigma: 26 },
];

export const fig5Series: CdfSeries[] = [
  { name: 'NSFNET — MAPE ۲٫۵۹٪', color: '#53d6d0', mu: 2.59, sigma: 2.4 },
  { name: 'GEANT — MAPE ۳٫۰۱٪', color: '#8499ff', mu: 3.01, sigma: 2.9 },
  { name: 'GBN — MAPE ۳٫۸۸٪', color: '#e4ad70', mu: 3.88, sigma: 3.4 },
];

export const fig6Series: CdfSeries[] = [
  { name: 'TwinNet — MAPE ۳٫۸٪', color: '#53d6d0', mu: 3.8, sigma: 4.2 },
  { name: 'RouteNet — > ۷۰٪', color: '#8499ff', mu: 70, sigma: 22, dash: '5 4' },
  { name: 'MLP — > ۸۵٪', color: '#929cab', mu: 86, sigma: 16, dash: '2 4' },
];

export const fig8Series: CdfSeries[] = [
  { name: 'ABILENE — ۵٫۶٪', color: '#53d6d0', mu: 5.6, sigma: 5.6 },
  { name: 'GEANT — ۷٫۱٪', color: '#8499ff', mu: 7.1, sigma: 6.8 },
  { name: 'GBN — ۸٫۹٪', color: '#e4ad70', mu: 8.9, sigma: 8.2 },
];

export const fig9Series: CdfSeries[] = [
  { name: 'TwinNet — ۷٫۱٪', color: '#53d6d0', mu: 7.1, sigma: 7.4 },
  { name: 'RouteNet — ۶۸٫۶٪', color: '#8499ff', mu: 68.6, sigma: 22, dash: '5 4' },
  { name: 'MLP — ۷۵٫۸٪', color: '#929cab', mu: 75.8, sigma: 18, dash: '2 4' },
];

/** Figure 10 trends are read from the paper's description, not digitised; curves are schematic. */
export const fig10Routing = {
  labels: ['1000', '1200', '1400', '1600', '1800', '1900'],
  twe: { name: 'TwinNet + optimizer', color: '#53d6d0' },
  fluid: { name: 'Fluid + optimizer', color: '#8499ff' },
  sp: { name: 'Shortest Path (FIFO)', color: '#929cab' },
};

export const REFS: string[] = [
  'Akyildiz, et al., A roadmap for traffic engineering in SDN-OpenFlow networks, Comput. Netw. 71 (2014) 1–30.',
  'F.S. Yiannis Yiakoumis, Network tokens, (draft-yiakoumis-network-tokens-01) 2020, Work in Progress.',
  'Z. Yang, et al., Software-defined wide area network (SD-WAN): Architecture, advances and opportunities, in: International Conference on Computer Communication and Networks, ICCCN, 2019, pp. 1–9.',
  'H. Zhang, et al., Network slicing based 5G and future mobile networks: mobility, resource management, and challenges, IEEE Commun. Mag. 55 (8) (2017) 138–145.',
  'X. Li, D. Li, et al., A review of industrial wireless networks in the context of industry 4.0, Wirel. Netw. 23 (1) (2017) 23–41.',
  'M. Simsek, et al., 5G-enabled tactile internet, IEEE J. Sel. Areas Commun. 34 (3) (2016) 460–473.',
  'R. Gupta, et al., Tactile internet and its applications in 5G era: A comprehensive review, Int. J. Commun. Syst. 32 (14) (2019) e3981.',
  'Z. Chen, et al., NEW IP framework and protocol for future applications, in: IEEE/IFIP Network Operations and Management Symposium, 2020, pp. 1–5.',
  'R. Li, Towards a new internet for the year 2030 and beyond, in: Annual ITU IMT-2020/5G Workshop Demo Day, 2018, pp. 1–21.',
  'F. Ciucu, J. Schmitt, Perspectives on network calculus: no free lunch, but still good value, in: ACM SIGCOMM, 2012, pp. 311–322.',
  'J.W. Guck, V. Bemten, et al., Unicast QoS routing algorithms for SDN: A comprehensive survey and performance evaluation, IEEE Commun. Surv. Tutor. 20 (1) (2017) 388–415.',
  'G. Giambene, Queuing Theory and Telecommunications, vol. 585, Springer, 2014.',
  'Z. Xu, et al., Experience-driven networking: A deep reinforcement learning based approach, in: IEEE INFOCOM, 2018, pp. 1871–1879.',
  'R. Hartert, et al., A declarative and expressive approach to control forwarding paths in carrier-grade networks, ACM SIGCOMM Comput. Commun. Rev. 45 (4) (2015) 15–28.',
  'L. Guo, I. Matta, Search space reduction in QoS routing, Comput. Netw. 41 (1) (2003) 73–88.',
  'M. Jadin, F. Aubry, P. Schaus, O. Bonaventure, CG4SR: Near optimal traffic engineering for segment routing with column generation, in: IEEE INFOCOM, 2019, pp. 1333–1341.',
  'R. Bhatia, et al., Optimized network traffic engineering using segment routing, in: IEEE INFOCOM, 2015, pp. 657–665.',
  'S. Xiao, et al., Deep-q: Traffic-driven qos inference using deep generative network, in: ACM SIGCOMM Workshop on Network Meets AI & ML, 2018, pp. 67–73.',
  'V. Mnih, et al., Human-level control through deep reinforcement learning, Nature 518 (7540) (2015) 529–533.',
  'Y. LeCun, et al., Deep learning, Nature 521 (7553) (2015) 436–444.',
  'X.D. Cheng Zhou, Concepts of digital twin network, (draft-zhou-nmrg-digitaltwin-network-concepts-00) 2020, Work in Progress.',
  'H. Laaki, et al., Prototyping a digital twin for real time remote control over mobile networks: Application of remote surgery, IEEE Access 7 (2019) 20325–20336.',
  'H.X. Nguyen, R. Trestian, D. To, M. Tatipamula, Digital twin for 5G and beyond, IEEE Commun. Mag. 59 (2) (2021) 10–15.',
  'J. Autiosalo, Platform for industrial internet and digital twin focused education, research, and innovation: Ilmatar the overhead crane, in: IEEE World Forum on Internet of Things (WF-IoT), 2018, pp. 241–244.',
  'A. Mestres, et al., Understanding the modeling of computer network delays using neural networks, in: ACM SIGCOMM BigDAMA Workshop, 2018, pp. 46–52.',
  'M. Wang, et al., Machine learning for networking: Workflow, advances and opportunities, IEEE Netw 32 (2) (2017) 92–99.',
  'F. Scarselli, M. Gori, et al., The graph neural network model, IEEE Trans. Neural Netw. 20 (1) (2008) 61–80.',
  'O. Bousquet, A. Elisseeff, Stability and generalization, J. Mach. Learn. Res. 2 (2002) 499–526.',
  'S. Knight, H. Nguyen, et al., The internet topology zoo, IEEE J. Sel. Areas Commun. 29 (9) (2011) 1765–1775, http://dx.doi.org/10.1109/JSAC.2011.111002.',
  'F. Krasniqi, J. Elias, J. Leguay, A.E. Redondi, End-to-end delay prediction based on traffic matrix sampling, in: IEEE INFOCOM 2020 — IEEE Conference on Computer Communications Workshops (INFOCOM WKSHPS), IEEE, 2020, pp. 774–779.',
  'K. Rusek, J. Suárez-Varela, P. Almasan, P. Barlet-Ros, A. Cabellos-Aparicio, RouteNet: Leveraging graph neural networks for network modeling and optimization in SDN, IEEE J. Sel. Areas Commun. 38 (10) (2020) 2260–2270.',
  'C. Kim, et al., In-band network telemetry via programmable dataplanes, in: ACM SIGCOMM, Posters and Demos, 2015.',
  'M. Yu, L. Jose, R. Miao, Software defined traffic measurement with OpenSketch, in: Symposium on Networked Systems Design and Implementation, NSDI, 2013, pp. 29–42.',
  'R.B. Cooper, Queueing theory, in: Proceedings of the ACM’81 Conference, 1981, pp. 119–122.',
  'K. Weiss, T.M. Khoshgoftaar, D. Wang, A survey of transfer learning, J. Big Data 3 (1) (2016) 9.',
  'S. Gay, P. Schaus, S. Vissicchio, Repetita: Repeatable experiments for performance evaluation of traffic-engineering algorithms, 2017, arXiv preprint arXiv:1710.08665.',
  'A. Varga, Discrete event simulation system, in: European Simulation Multiconference, ESM, 2001, pp. 1–7.',
  'X. Hei, J. Zhang, et al., Wavelength converter placement in least-load-routing-based optical networks using genetic algorithms, J. Opt. Netw. 3 (5) (2004) 363–378.',
  'F. Barreto, et al., Fast emergency paths schema to overcome transient link failures in ospf routing, 2012, arXiv preprint arXiv:1204.2465.',
  'J. Pedro, J. Santos, J. Pires, Performance evaluation of integrated OTN/DWDM networks with single-stage multiplexing of optical channel data units, in: International Conference on Transparent Optical Networks, 2011, pp. 1–4.',
  'P.W. Battaglia, et al., Relational inductive biases, deep learning, and graph networks, 2018, arXiv preprint arXiv:1806.01261.',
  'J. Gilmer, et al., Neural message passing for quantum chemistry, 2017, arXiv preprint arXiv:1704.01212.',
  'P. Battaglia, et al., Interaction networks for learning about objects, relations and physics, in: Advances in Neural Information Processing Systems, 2016, pp. 4502–4510.',
  'P. Gainza, et al., Deciphering interaction fingerprints from protein molecular surfaces using geometric deep learning, Nature Methods 17 (2) (2020) 184–192.',
  'W. Fan, et al., Graph neural networks for social recommendation, in: The ACM World Wide Web Conference, WWW, 2019, pp. 417–426.',
  'D. Raposo, et al., Discovering objects and their relations from entangled scene representations, 2017, arXiv preprint arXiv:1702.05068.',
  'K. Xu, W. Hu, J. Leskovec, S. Jegelka, How powerful are graph neural networks? 2018, arXiv preprint arXiv:1810.00826.',
  'D.E. Rumelhart, et al., Learning representations by back-propagating errors, Nature 323 (6088) (1986) 533–536.',
  'J. Zhou, et al., Graph neural networks: A review of methods and applications, 2018, arXiv preprint arXiv:1812.08434.',
  'J. Chung, C. Gulcehre, K. Cho, Y. Bengio, Empirical evaluation of gated recurrent neural networks on sequence modeling, 2014, arXiv preprint arXiv:1412.3555.',
  'G. Klambauer, T. Unterthiner, A. Mayr, S. Hochreiter, Self-normalizing neural networks, in: Advances in Neural Information Processing Systems, NIPS, 2017.',
  'M. Ferriol-Galmés, Building a digital twin for network optimization using graph neural networks, 2021, GitHub Repository https://github.com/MiquelFerriol/Papers/wiki/TwinNet.',
  'S. Floyd, V. Paxson, Difficulties in simulating the internet, IEEE/ACM Trans. Netw. 9 (4) (2001) 392–403.',
  'M.E. Newman, S.H. Strogatz, D.J. Watts, Random graphs with arbitrary degree distributions and their applications, Phys. Rev. E 64 (2) (2001) 026118.',
  'A. Botchkarev, Performance metrics (error measures) in machine learning regression, forecasting and prognostics: Properties and typology, 2018, arXiv preprint arXiv:1809.03006.',
  'S. Orlowski, R. Wessäly, M. Pióro, A. Tomaszewski, SNDlib 1.0 — Survivable network design library, Netw. Int. J. 55 (3) (2010) 276–286, http://sndlib.zib.de.',
  'R. Fontugne, P. Borgnat, P. Abry, K. Fukuda, Mawilab: Combining diverse anomaly detectors for automated anomaly labeling and performance benchmarking, in: ACM CoNEXT ’10, Philadelphia, PA, 2010.',
  'S. Schnitter, et al., Quality-of-service class specific traffic matrices in IP/MPLS networks, in: ACM Internet Measurement Conference, 2007, pp. 253–258.',
  'M. Gallo, A. Finamore, G. Simon, D. Rossi, Real-time deep learning based traffic analytics, ACM SIGCOMM, Demo Session (2020).',
  'Cisco systems TRex: Cisco’s realistic traffic generator, 2022, https://trex-tgn.cisco.com/. (Accessed 16 May 2022).',
  'NTOP PF_RING: High-speed packet capture, filtering and analysis, 2022, https://www.ntop.org/products/packet-capture/pf_ring/. (Accessed 06 May 2022).',
  'J.-Y. Le Boudec, P. Thiran, Network Calculus: A Theory of Deterministic Queuing Systems for the Internet, vol. 2050, Springer Science & Business Media, 2001.',
  'A. Valadarsky, et al., Learning to route, in: ACM Workshop on Hot Topics in Networks, 2017, pp. 185–191.',
  'X. Chen, et al., Deep-RMSA: A deep-reinforcement-learning routing, modulation and spectrum assignment agent for elastic optical networks, in: 2018 Optical Fiber Communications Conference and Exposition, OFC, 2018, pp. 1–3.',
  'F. Geyer, S. Bondorf, DeepTMA: Predicting effective contention models for network calculus using graph neural networks, in: IEEE INFOCOM, 2019, pp. 1009–1017.',
  'K. Rusek, J. Suárez-Varela, et al., Unveiling the potential of graph neural networks for network modeling and optimization in SDN, in: ACM Symposium on SDN Research, 2019, pp. 140–151.',
  'Z. Meng, et al., Interpreting deep learning-based networking systems, in: ACM SIGCOMM, 2020, pp. 154–171.',
  'P. Almasan, J. Suárez-Varela, et al., Deep reinforcement learning meets graph neural networks: Exploring a routing optimization use case, 2019, arXiv preprint arXiv:1910.07421.',
  'H. Zhu, V. Gupta, S.S. Ahuja, Y. Tian, Y. Zhang, X. Jin, Network planning with deep reinforcement learning, in: Proceedings of the 2021 ACM SIGCOMM 2021 Conference, 2021, pp. 258–271.',
  'M. Ye, J. Zhang, Z. Guo, H.J. Chao, Date: Disturbance-aware traffic engineering with reinforcement learning in software-defined networks, in: 2021 IEEE/ACM 29th International Symposium on Quality of Service, IWQOS, IEEE, 2021, pp. 1–10.',
  'G. Bernárdez, J. Suárez-Varela, A. López, B. Wu, S. Xiao, X. Cheng, P. Barlet-Ros, A. Cabellos-Aparicio, Is machine learning ready for traffic engineering optimization? in: 2021 IEEE 29th International Conference on Network Protocols (ICNP), IEEE, 2021, pp. 1–11.',
  'M. Ye, J. Zhang, Z. Guo, H.J. Chao, Federated traffic engineering with supervised learning in multi-region networks, in: 2021 IEEE 29th International Conference on Network Protocols, ICNP, IEEE, 2021, pp. 1–12.',
];
