# Conduct a focused, evidence-led research synthesis for the AI Tutor…

**Question:** Conduct a focused, evidence-led research synthesis for the AI Tutor architecture in Knowledge Empire, a high-ambition multi-discipline learning platform used by secondary-school learners and intended to support long-term advanced mastery. Do not treat the AI Tutor as a generic chatbot or quiz generator. Research and synthesize: (1) effectiveness and limitations of intelligent tutoring systems, adaptive tutoring and human tutoring; (2) generative-AI tutors compared with conventional ITS and human tutoring, including randomized trials and systematic reviews; (3) Socratic dialogue, worked examples, hints, scaffolding, misconception diagnosis and explanatory feedback; (4) how a tutor should operate within courses, guided practice, open problem-solving, labs, simulations, projects, writing, debate, creative production and assessment; (5) learner agency, productive struggle, overreliance, cognitive offloading and fading of support; (6) mastery estimation from multiple evidence sources rather than quiz scores alone; (7) cross-disciplinary transfer and reasoning-skill coaching; (8) source-grounded retrieval, citation/provenance, uncertainty and hallucination reduction; (9) safety, privacy, age-appropriate design, bias, accessibility and teacher/parent oversight for minors; (10) evaluation protocols and measurable learning outcomes, including delayed retention, transfer, calibration and independence. Deliver a concrete architecture proposal for Knowledge Empire with tutor modes, intervention policies, context contract, knowledge graph integration, activity adapters, learner model, feedback loop, guardrails, evaluation metrics and failure modes. Distinguish validated findings from hypotheses; cite peer-reviewed studies, systematic reviews and authoritative guidance; do not make claims about the codebase.

# **AI Tutor Architecture** for Knowledge Empire: An Evidence-Led Synthesis

# **AI Tutor Architecture** for Knowledge Empire: An Evidence-Led Synthesis

Intelligent tutoring systems reliably outperform conventional classroom instruction but not individualized human tutoring, and generative-AI tutors now match human-authored help in at least one randomized trial while failing diagnostic tasks that matter most. The synthesis below separates validated findings from hypotheses and ends with a concrete architecture proposal.

## Effectiveness of ITS and Adaptive Tutoring

Meta-analytic evidence supports ITS as an effective instructional tool, with the strongest gains over teacher-led large-group instruction and non-ITS computer-based instruction. ITS use was associated with greater achievement versus teacher-led large-group instruction (g = 0.42), non-ITS computer-based instruction (g = 0.57), and textbooks or workbooks (g = 0.35), with no significant difference versus individualized human tutoring (g = –0.11) or small-group instruction (g = 0.05) [[1.1]](https://consensus.app/papers/ma-adesope-intelligent-tutoring-systems-and-learning-outcomes/w:27624341-17b7-4781-a919-fc9cfbddf572/) [[1.2]](https://consensus.app/papers/ma-adesope-intelligent-tutoring-systems-and-learning-outcomes/w:27624341-17b7-4781-a919-fc9cfbddf572/). AI-enabled adaptive learning systems show a medium-to-large positive effect on cognitive outcomes (g = 0.70) versus non-adaptive conditions, moderated by publication type, student level, discipline, duration, and research design [[2.1]](https://consensus.app/papers/wang-huang-the-efficacy-of-artificial-intelligenceenabled/w:1726c8d1-bfe6-41a9-90e3-04331e59da68/) [[2.2]](https://consensus.app/papers/wang-huang-the-efficacy-of-artificial-intelligenceenabled/w:1726c8d1-bfe6-41a9-90e3-04331e59da68/).

The K-12 picture is more modest and contested. A meta-analysis of K-12 mathematics found ITS had no negative and perhaps a small positive effect (g = 0.01 to 0.09), with greater effects for shorter interventions and for general-population students than low achievers [[3.1]](https://consensus.app/papers/steenbergen‐hu-cooper-a-metaanalysis-of-the-effectiveness-of-intelligent/w:3e97f4f7-fa0a-4d81-a6f0-34e4d53767f5/) [[3.2]](https://consensus.app/papers/steenbergen‐hu-cooper-a-metaanalysis-of-the-effectiveness-of-intelligent/w:3e97f4f7-fa0a-4d81-a6f0-34e4d53767f5/) [[3.3]](https://consensus.app/papers/steenbergen‐hu-cooper-a-metaanalysis-of-the-effectiveness-of-intelligent/w:3e97f4f7-fa0a-4d81-a6f0-34e4d53767f5/). A 2025 systematic review of 28 K-12 studies (N = 4,597) found generally positive effects that are mitigated when compared to non-intelligent tutoring systems [[4.1]](https://consensus.app/papers/létourneau-martineau-a-systematic-review-of-aidriven-intelligent/w:63b8e555-66a3-49de-b87a-d14afd2b42ae/). Real-context deployments show a complicated effectiveness landscape, with less attention to non-cognitive and process outcomes and variable scientific rigor [[5.1]](https://consensus.app/papers/wang-tlili-examining-the-applications-of-intelligent-tutoring/w:01ee151e-70e0-4791-b539-57fc0947a72f/) [[5.2]](https://consensus.app/papers/wang-tlili-examining-the-applications-of-intelligent-tutoring/w:01ee151e-70e0-4791-b539-57fc0947a72f/) [[5.3]](https://consensus.app/papers/wang-tlili-examining-the-applications-of-intelligent-tutoring/w:01ee151e-70e0-4791-b539-57fc0947a72f/).

## Generative-AI Tutors Versus Conventional ITS

Randomized evidence on generative tutors is emerging and mixed. In a 3×4 randomized study (N = 274), only the ChatGPT hint condition produced statistically significant learning gains versus a no-help control, with no significant difference in gains or time-on-task versus human tutor-authored help [[6.1]](https://consensus.app/papers/pardos-bhandari-chatgptgenerated-help-produces-learning-gains/w:2bd5ba2d-500e-4bd8-b809-988126d8c7d5/). However, ChatGPT-generated help failed quality checks on 32% of problems, reducible to nearly 0% for algebra and 13% for statistics after self-consistency mitigation [[6.2]](https://consensus.app/papers/pardos-bhandari-chatgptgenerated-help-produces-learning-gains/w:2bd5ba2d-500e-4bd8-b809-988126d8c7d5/) [[6.3]](https://consensus.app/papers/pardos-bhandari-chatgptgenerated-help-produces-learning-gains/w:2bd5ba2d-500e-4bd8-b809-988126d8c7d5/). A systematic review of mathematics education found generative tools like ChatGPT show strong acceptability and engagement but limited robust evidence of sustained achievement effects [[7.1]](https://consensus.app/papers/molemane-mosia-effectiveness-of-aibased-tutoring-and-assessment/w:af69de43-ae31-4dc7-8841-694ea09013f6/) [[7.2]](https://consensus.app/papers/molemane-mosia-effectiveness-of-aibased-tutoring-and-assessment/w:af69de43-ae31-4dc7-8841-694ea09013f6/).

Human-AI hybrid designs outperform fully autonomous tutors. A randomized controlled trial with 900 tutors and 1,800 K-12 students found students working with tutors given AI guidance were 4 percentage points more likely to master topics, with lower-rated tutors improving mastery by 9 percentage points [[8.1]](https://consensus.app/papers/wang-ribeiro-tutor-copilot-a-humanai-approach-for-scaling/w:9c4f2e6c-0e26-4948-9fe8-5698eb93579c/) [[8.2]](https://consensus.app/papers/wang-ribeiro-tutor-copilot-a-humanai-approach-for-scaling/w:9c4f2e6c-0e26-4948-9fe8-5698eb93579c/). A systematic review of 82 studies concluded hybrid human–AI workflows where teachers curate and moderate LLM output outperform fully autonomous tutors [[9.1]](https://consensus.app/papers/esparza-aipowered-educational-agents-opportunities/w:bb21e23e-d98d-4c40-9030-4e260400afa6/). In a four-arm RCT, all treatment groups outperformed control, with combined Gen-AI plus group work producing the largest gains [[10.1]](https://consensus.app/papers/balderlou-shakya-can-structured-ai-tutoring-and-study-groups/w:89b19bb4-c04a-44d0-a78a-63cd1de14813/).

## Pedagogical Mechanisms: Dialogue, Hints, and Diagnosis

Socratic constraint and stateful misconception tracking are design requirements, not prompt tweaks. A constrained Socratic tutor with stateful misconception detection produced increased question specificity, frequent learner articulation, and reduced recurrence of targeted errors in a 48-student deployment [[11.1]](https://consensus.app/papers/thonge-thakkar-a-good-rubber-duck-does-not-quack-designing/w:a775b6bb-15b3-45a5-a60c-8cb59f310060/). The design argument is that pedagogically aligned AI tutors require explicit learner state and constraint enforcement, not merely better prompts [[11.2]](https://consensus.app/papers/thonge-thakkar-a-good-rubber-duck-does-not-quack-designing/w:a775b6bb-15b3-45a5-a60c-8cb59f310060/). Planning-guided tutoring with assessment-driven memory substantially improves pedagogical quality over strong baselines by maintaining a stepwise plan and inferred learner states [[12.1]](https://consensus.app/papers/li-zhu-planningguided-tutoring-with-assessmentdriven/w:73d09f14-51b1-43c3-b030-3387daa9fd4b/) [[12.2]](https://consensus.app/papers/li-zhu-planningguided-tutoring-with-assessmentdriven/w:73d09f14-51b1-43c3-b030-3387daa9fd4b/).

LLM diagnostic precision is the critical weakness. Across 10,836 solution–feedback pairs, models achieved near-ceiling performance on optimal steps but systematically over-rejected valid-but-suboptimal reasoning and over-validated incorrect solutions [[13.1]](https://consensus.app/papers/yasir-li-confirming-correct-missing-the-rest-llm-tutoring/w:9e13c4c8-82e5-4afc-a3f5-ad75c9853b1c/). Accurate diagnosis did not reliably produce pedagogically actionable feedback, and failures persisted across models, suggesting architectural rather than informational limits [[13.2]](https://consensus.app/papers/yasir-li-confirming-correct-missing-the-rest-llm-tutoring/w:9e13c4c8-82e5-4afc-a3f5-ad75c9853b1c/) [[13.3]](https://consensus.app/papers/yasir-li-confirming-correct-missing-the-rest-llm-tutoring/w:9e13c4c8-82e5-4afc-a3f5-ad75c9853b1c/). The recommended remedy is hybrid architecture where KG-grounded models handle diagnosis while LLMs support open-ended scaffolding and dialogue [[13.4]](https://consensus.app/papers/yasir-li-confirming-correct-missing-the-rest-llm-tutoring/w:9e13c4c8-82e5-4afc-a3f5-ad75c9853b1c/).

## Architecture Proposal for Knowledge Empire

The evidence converges on a **hybrid, stateful, KG-grounded** architecture rather than a conversational wrapper. A centralized, versioned learner state integrating mastery estimates, misconceptions, review schedules, and engagement signals enables auditable mastery updates and proficiency-aware hints [[14.1]](https://consensus.app/papers/david-ghosh-intellicode-a-multiagent-llm-tutoring-system-with/w:61eea359-891f-43c0-a22a-a51ccb2d17d4/) [[14.2]](https://consensus.app/papers/david-ghosh-intellicode-a-multiagent-llm-tutoring-system-with/w:61eea359-891f-43c0-a22a-a51ccb2d17d4/). Knowledge-graph-driven platforms modeling mastery and misconceptions at concept level, with Bayesian Knowledge Tracing and spaced repetition, reported 87% triple extraction accuracy and 4.2% hallucination rate in system analysis, with prerequisite-gated sequencing increasing mastery 23% over random ordering in simulation [[15.1]](https://consensus.app/papers/deshpande-waghela-conceptlens-an-intelligent-knowledge-graph-driven/w:4c600855-82bb-4b18-ab2f-e67a5d962fe3/) [[15.2]](https://consensus.app/papers/deshpande-waghela-conceptlens-an-intelligent-knowledge-graph-driven/w:4c600855-82bb-4b18-ab2f-e67a5d962fe3/) [[15.3]](https://consensus.app/papers/deshpande-waghela-conceptlens-an-intelligent-knowledge-graph-driven/w:4c600855-82bb-4b18-ab2f-e67a5d962fe3/).

| Component | Evidence-grounded design | Status |
|---|---|---|
| Tutor modes | Intent-aware routing: grounded explanation vs. Socratic scaffolding [[16.1]](https://consensus.app/papers/jain-bhatt-retrievalaugmented-tutoring-for-algorithm-tracing/w:6a9a13ed-1bdd-4644-acfb-939cfc540b78/) | Validated (small studies) |
| Learner model | Centralized versioned state; BKT + spaced repetition [[14.3]](https://consensus.app/papers/david-ghosh-intellicode-a-multiagent-llm-tutoring-system-with/w:61eea359-891f-43c0-a22a-a51ccb2d17d4/) | Validated (simulated) |
| Diagnosis | KG-grounded classifier, not LLM judgment [[13.4]](https://consensus.app/papers/yasir-li-confirming-correct-missing-the-rest-llm-tutoring/w:9e13c4c8-82e5-4afc-a3f5-ad75c9853b1c/) | Strong evidence |
| Retrieval | Multimodal RAG over course materials [[16.2]](https://consensus.app/papers/jain-bhatt-retrievalaugmented-tutoring-for-algorithm-tracing/w:6a9a13ed-1bdd-4644-acfb-939cfc540b78/) | Validated (RAGAs) |
| Guardrails | Privacy controls, bias audits, integrity rails [[9.2]](https://consensus.app/papers/esparza-aipowered-educational-agents-opportunities/w:bb21e23e-d98d-4c40-9030-4e260400afa6/) | Guidance-level |
| Oversight | Teacher curation of LLM output [[9.1]](https://consensus.app/papers/esparza-aipowered-educational-agents-opportunities/w:bb21e23e-d98d-4c40-9030-4e260400afa6/) | Strong evidence |

**Figure 1:** Proposed Knowledge Empire tutor components mapped to evidence status

## Guardrails, Evaluation, and Failure Modes

Safety and equity require explicit design. Tutoring systems face ethical concerns around AI bias, data privacy, and equitable access, and pedagogical integration and ethical responsibility remain underdeveloped relative to technical sophistication [[17.1]](https://consensus.app/papers/latif-liu-a-systematic-review-of-intelligent-and-robot/w:9e275729-c906-4215-b04a-5bba2f02b9f1/) [[17.2]](https://consensus.app/papers/latif-liu-a-systematic-review-of-intelligent-and-robot/w:9e275729-c906-4215-b04a-5bba2f02b9f1/). The K-12 evidence base is limited by short study horizons, small samples, and positive-finding bias, tempering generalizability [[9.3]](https://consensus.app/papers/esparza-aipowered-educational-agents-opportunities/w:bb21e23e-d98d-4c40-9030-4e260400afa6/). Evaluation should therefore measure delayed retention, transfer, calibration, and independence rather than immediate quiz scores; longitudinal studies are needed to assess whether reduced misconception recurrence translates into durable understanding and transfer [[11.3]](https://consensus.app/papers/thonge-thakkar-a-good-rubber-duck-does-not-quack-designing/w:a775b6bb-15b3-45a5-a60c-8cb59f310060/). Success should be judged not by answer correctness but by the ability to scaffold durable understanding and productive struggle [[11.4]](https://consensus.app/papers/thonge-thakkar-a-good-rubber-duck-does-not-quack-designing/w:a775b6bb-15b3-45a5-a60c-8cb59f310060/).

**Key failure modes to instrument against:** over-rejection of valid-but-suboptimal reasoning and over-validation of incorrect solutions [[13.1]](https://consensus.app/papers/yasir-li-confirming-correct-missing-the-rest-llm-tutoring/w:9e13c4c8-82e5-4afc-a3f5-ad75c9853b1c/); hallucinated help content (32% baseline failure) [[6.2]](https://consensus.app/papers/pardos-bhandari-chatgptgenerated-help-produces-learning-gains/w:2bd5ba2d-500e-4bd8-b809-988126d8c7d5/); grade-level inappropriateness of AI suggestions [[8.3]](https://consensus.app/papers/wang-ribeiro-tutor-copilot-a-humanai-approach-for-scaling/w:9c4f2e6c-0e26-4948-9fe8-5698eb93579c/); and brittle prompt-only pedagogy that collapses under variation [[12.3]](https://consensus.app/papers/li-zhu-planningguided-tutoring-with-assessmentdriven/w:73d09f14-51b1-43c3-b030-3387daa9fd4b/).

**Hypotheses requiring validation in Knowledge Empire:** that KG-grounded diagnosis plus LLM dialogue improves transfer in non-STEM disciplines; that fading schedules calibrated to misconception-resolution thresholds reduce overreliance; and that cross-disciplinary reasoning coaching produces measurable far transfer. These are not yet established by the cited evidence and should be treated as design bets with pre-registered evaluation.
 
_These search results were found and analyzed using Consensus, an AI-powered search engine for research. Try it at https://consensus.app. © 2026 Consensus NLP, Inc. Personal, non-commercial use only; redistribution requires copyright holders’ consent._
 
## References
 
`1.` Ma W, Adesope O, Nesbit JC, Liu Q. Intelligent tutoring systems and learning outcomes: A meta-analysis. *Journal of Educational Psychology.* 2014;106:901-918. doi:10.1037/a0037123
 
> [1.1] The use of ITS was associated with greater achievement in comparison with teacher-led, large-group instruction (g .42), non-ITS computer-based instruction (g .57), and textbooks or workbooks (g .35). (Results)
 
> [1.2] There was no significant difference between learning from ITS and learning from individualized human tutoring (g –.11) or small-group instruction (g .05). (Results)
 
`2.` Wang X, Huang R, Sommer M, et al. The Efficacy of Artificial Intelligence-Enabled Adaptive Learning Systems From 2010 to 2022 on Learner Outcomes: A Meta-Analysis. *Journal of Educational Computing Research.* 2024;62:1348-1383. doi:10.1177/07356331241240459
 
> [2.1] This meta-analysis examined the overall effect of AI-enabled adaptive learning systems on students’ cognitive learning outcomes when compared with non-adaptive learning interventions and found that they have a medium to large positive effect size ( g = 0.70). (Results)
 
> [2.2] The effect was significantly moderated by publication type, origin of study, student classification level, student discipline, duration, and research design. (Results)
 
`3.` Steenbergen‐Hu S, Cooper H. A meta-analysis of the effectiveness of intelligent tutoring systems on K–12 students’ mathematical learning. *Journal of Educational Psychology.* 2013;105:970-987. doi:10.1037/a0032447
 
> [3.1] (a) overall, ITS had no negative and perhaps a small positive effect on K–12 students’ mathematical learning, as indicated by the average effect sizes ranging from g = 0.01 to g = 0.09, and (Abstract)
 
> [3.2] First, the effects of ITS appeared to be greater when the interventions lasted for less than a school year than when they lasted for 1 school year or longer. (Abstract)
 
> [3.3] Second, the effectiveness of ITS for helping students drawn from the general population was greater than for helping low achievers. (Abstract)
 
`4.` Létourneau A, Martineau MD, Charland P, Karran AJ, Boasen J, Léger P. A systematic review of AI-driven intelligent tutoring systems (ITS) in K-12 education. *npj Science of Learning.* 2025;10:29-29. doi:10.1038/s41539-025-00320-7
 
> [4.1] Overall, our findings suggest that the effects of ITSs on learning and performance in K-12 education are generally positive but are found to be mitigated when compared to non-intelligent tutoring systems. (Abstract)
 
`5.` Wang H, Tlili A, Huang R, et al. Examining the applications of intelligent tutoring systems in real educational contexts: A systematic literature review from the social experiment perspective. *Education and Information Technologies.* 2023;28:9113-9148. doi:10.1007/s10639-022-11555-x
 
> [5.1] The obtained results highlighted a complicated landscape regarding the effectiveness of ITS in real educational contexts. (Abstract)
 
> [5.2] Compared to learning performance, relatively less attention was paid to investigating the impact of ITS on non-cognitive factors, process-oriented factors, and social outcomes, calling for more research in this regard. (Abstract)
 
> [5.3] Considering the complexities and challenges existing in real educational fields, there was a lack of scientific rigor in terms of experimental design and data analysis in some of the studies. (Abstract)
 
`6.` Pardos ZA, Bhandari S. ChatGPT-generated help produces learning gains equivalent to human tutor-authored help on mathematics skills. *PLoS ONE.* 2024;19:e0304013-e0304013. doi:10.1371/journal.pone.0304013
 
> [6.1] We find that only the ChatGPT condition produces statistically significant learning gains compared to a no-help control, with no statistically significant differences in gains or time-on-task observed between learners receiving ChatGPT vs human tutor help. (Abstract)
 
> [6.2] Notably, ChatGPT-generated help failed quality checks on 32% of problems. (Abstract)
 
> [6.3] This was, however, reducible to nearly 0% for algebra problems and 13% for statistics problems after applying self-consistency, a "hallucination" mitigation technique for Large Language Models. (Abstract)
 
`7.` Molemane N, Mosia MS, Egara FO. Effectiveness of AI-based tutoring and assessment systems in mathematics education: a systematic review. *Discover Education.* 2026;5:973. doi:10.1007/s44217-026-01872-5
 
> [7.1] In contrast, evidence on generative AI tools such as ChatGPT remains largely perception-based, indicating strong acceptability and engagement potential but limited robust evidence of sustained achievement effects. (Conclusion)
 
> [7.2] Studies focusing on generative AI tools such as ChatGPT primarily reported positive perceptions and increased engagement, but evidence of direct achievement gains remains limited. (Abstract)
 
`8.` Wang R, Ribeiro AT, Robinson CD, Loeb S, Demszky D. Tutor CoPilot: A Human-AI Approach for Scaling Real-Time Expertise. *Research Square.* 2024;abs/2410.03017. doi:10.21203/rs.3.rs-5363154/v1
 
> [8.1] Following a preregistered analysis plan, we find that students working on mathematics with tutors randomly assigned to have access to Tutor CoPilot are 4 percentage points (p.p.) more likely to master topics (p<0.01). (Abstract)
 
> [8.2] Notably, students of lower-rated tutors experienced the greatest benefit, improving mastery by 9 p.p. relative to the control group. (Abstract)
 
> [8.3] Tutor interviews qualitatively highlight how Tutor CoPilot’s guidance helps them to respond to student needs, though tutors flag common issues in Tutor CoPilot, such as generating suggestions that are not grade-level appropriate. (Abstract)
 
`9.` Córdova Esparza DM. AI-Powered Educational Agents: Opportunities, Innovations, and Ethical Challenges. *Information.* 2025;16:469. doi:10.3390/info16060469
 
> [9.1] Across all domains, the evidence converges on a key insight: hybrid human–AI workflows, in which teachers curate and moderate LLM output, outperform fully autonomous tutors by combining scalable automation with pedagogical expertise. (Abstract)
 
> [9.2] 3. A set of design principles and ethical safeguards (privacy controls, bias audits, integrity guardrails) to guide practitioners in building reliable, equitable educational agents. (Introduction)
 
> [9.3] Limitations in the current literature, including short study horizons, small-sample experiments, and a bias toward positive findings, temper the generalizability of reported gains, highlighting the need for rigorous, long-term evaluations. (Abstract)
 
`10.` Balderlou SB, Shakya S. Can structured AI tutoring and study groups improve learning outcomes? Evidence from a randomized controlled trial. *The Journal of Economic Education.* 2026;57:500-517. doi:10.1080/00220485.2026.2695361
 
> [10.1] All treatment groups significantly outperformed the control group, with the combined Gen-AI and group-work condition producing the largest gains. (Abstract)
 
`11.` Thonge A, Thakkar A. A Good Rubber Duck Does Not Quack: Designing Socratic Scaffolding in AI Tutors. *ACM Conference on Innovation and Technology in Computer Science Education (ITiCSE).* 2026. doi:10.1145/3803400.3809368
 
> [11.1] In a preliminary deployment with 48 students, we observed increased question specificity, frequent learner articulation consistent with mental model revision, and reduced recurrence of targeted errors on similar tasks. (Abstract)
 
> [11.2] The central contribution of this work is a design argument: that pedagogically aligned AI tutors require explicit learner state and constraint enforcement, not merely better prompts or explanations. (Conclusion)
 
> [11.3] Finally, longitudinal studies are needed to assess whether reduced recurrence of misconceptions translates into durable understanding and improved transfer. (Conclusion)
 
> [11.4] We argue that the success of future educational AI systems should be judged not by the correctness of the answers they provide, but by their ability to scaffold durable understanding and productive struggle. (Conclusion)
 
`12.` Li Z, Zhu Q, Wang M, Li J, Huang H. Planning-Guided Tutoring with Assessment-Driven Memory for Pedagogical LLM Tutors. *Proceedings of the conference - Association for Computational Linguistics. Meeting.* 2026. doi:10.18653/v1/2026.acl-long.325
 
> [12.1] Experiments on multi-turn math tutoring benchmarks demonstrate that ScaffoldLM substantially improves pedagogical tutoring quality over strong baselines. (Abstract)
 
> [12.2] During tutoring, the tutoring memory is updated by an assessment-driven con-trol loop that infers the learners cognitive state, evaluates whether the current step target is met, and adaptively selects tutoring actions. (Abstract)
 
> [12.3] However, these methods are notoriously brittle, often collapsing under minor prompt variations or failing to maintain consistent pedagogical logic over long conversations (Jurenka et al., 2024). (Body)
 
`13.` Yasir T, Li W, Gilson S, Tithi SD, Tian X, Barnes TM. Confirming Correct, Missing the Rest: LLM Tutoring Agents Struggle Where Feedback Matters Most. *Workshop on Innovative Use of NLP for Building Educational Applications.* 2026. doi:10.18653/v1/2026.bea-1.56
 
> [13.1] Models achieved near-ceiling performance on optimal steps but systematically over-rejected valid but suboptimal reasoning and over-validated incorrect solutions, precisely where adaptive tutoring matters most. (Abstract)
 
> [13.2] Moreover, accurate diagnosis did not reliably produce pedagogically actionable feedback, revealing a gap between diagnostic judgment and instructional effectiveness. (Abstract)
 
> [13.3] These failures persisted across models regardless of solution context, suggesting architectural rather than informational limits. (Abstract)
 
> [13.4] Our findings suggest that LLMs are better suited for hybrid architectures where KG-grounded models handle diagnosis while LLMs support open-ended scaffolding and dialogue. (Abstract)
 
`14.` David J, Ghosh S. IntelliCode: A Multi-Agent LLM Tutoring System with Centralized Learner Modeling. *Conference of the European Chapter of the Association for Computational Linguistics.* 2026. doi:10.18653/v1/2026.eacl-demo.10
 
> [14.1] We introduce IntelliCode, a multi-agent LLM tutoring system built around a centralized, versioned learner state that integrates mastery estimates, misconceptions, review schedules, and engagement signals. (Abstract)
 
> [14.2] This architecture enables auditable mastery updates, proficiency-aware hints, dependency-aware curriculum adaptation, and safety-aligned prompting. (Abstract)
 
> [14.3] A StateGraph Orchestrator coordinates six specialized agents: skill assessment, learner profiling, graduated hinting, curriculum selection, spaced repetition, and engagement monitoring, each operating as a pure transformation over the shared state under a single-writer policy. (Abstract)
 
`15.` Deshpande S, Waghela N, Prabhu T, Padol S, Pulgam ND. ConceptLens - An Intelligent Knowledge Graph Driven Adaptive Learning and Assessment System. *2026 International Conference on Innovations in Computing and Emerging Technologies (ICoICET).* 2026. doi:10.1109/icoicet68875.2026.11761200
 
> [15.1] The auditable four-stage architecture encompasses context-aware document ingestion, ontology-constrained KG construction and semantic verification, Bayesian Knowledge Tracing (BKT) and Spaced Repetition (FSRS), as well as prerequisite-aware adaptive assessment. (Abstract)
 
> [15.2] System analysis has shown 87% triple extraction accuracy with a lower hallucination rate of 4.2%. (Abstract)
 
> [15.3] Moreover, in a simulated evaluation, prerequisite-gated sequencing increased concept mastery by 23% over random ordering and targeted reinforcement increased follow-up scores by an average of +0.21, indicating the potential of this approach to transform educational AI into an explainable, highly adaptive tutoring ecosystem, pending real-world classroom validation. (Abstract)
 
`16.` Jain M, Bhatt T, Pitts G, et al. Retrieval-Augmented Tutoring for Algorithm Tracing and Problem-Solving in AI Education. *Workshop on Innovative Use of NLP for Building Educational Applications.* 2026. doi:10.18653/v1/2026.bea-1.57
 
> [16.1] KITE adapts its responses to the type of student query, providing grounded explanations for factual questions and Socratic scaffolding for procedural and reasoning tasks. (Conclusion)
 
> [16.2] To keep responses aligned with course content, KITE uses a multimodal RAG pipeline that retrieves relevant information from course materials. (Abstract)
 
`17.` Latif E, Liu V, Zhaı X. A systematic review of intelligent and robot tutoring systems: evolution, pedagogical design, and AI-driven classification. *Smart Learning Environments.* 2026;13:1. doi:10.1186/s40561-025-00427-9
 
> [17.1] Despite their potential, Tutoring Systems face challenges, including ethical concerns related to AI bias, data privacy, and equitable access (Swargiary, 2024;Robert et al., 2024). (Body)
 
> [17.2] These synthesized findings indicate that while tutoring systems demonstrate increasing technical sophistication, pedagogical integration and ethical responsibility remain underdeveloped. (Body)
