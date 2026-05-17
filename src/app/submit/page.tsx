"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  UploadIcon, LinkIcon, GithubIcon, 
  AlertCircleIcon, CheckCircleIcon, ArrowRightIcon
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import styles from "./page.module.css";

type ResourceType = "agent" | "model" | "project" | "skill" | "tool";
type Step = 1 | 2 | 3;

export default function SubmitPage() {
  const [step, setStep] = useState<Step>(1);
  const [resourceType, setResourceType] = useState<ResourceType | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    url: "",
    description: "",
    category: "",
    tags: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const renderStep1 = () => (
    <div className={styles.stepContent}>
      <h2 className={styles.stepTitle}>选择资源类型</h2>
      <p className={styles.stepDesc}>选择你要提交的资源类型</p>
      
      <div className={styles.typeGrid}>
        {[
          { type: "agent" as ResourceType, label: "AI Agent", icon: "🤖", desc: "AI 助手、代理框架" },
          { type: "model" as ResourceType, label: "AI 模型", icon: "🧠", desc: "大语言模型、Embedding" },
          { type: "project" as ResourceType, label: "开源项目", icon: "📦", desc: "GitHub 开源项目" },
          { type: "skill" as ResourceType, label: "Skill", icon: "⚡", desc: "OpenClaw/Hermes Skill" },
          { type: "tool" as ResourceType, label: "工具", icon: "🔧", desc: "AI 开发工具" },
        ].map((item) => (
          <motion.button
            key={item.type}
            className={`${styles.typeCard} ${resourceType === item.type ? styles.selected : ""}`}
            onClick={() => setResourceType(item.type)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className={styles.typeIcon}>{item.icon}</span>
            <span className={styles.typeLabel}>{item.label}</span>
            <span className={styles.typeDesc}>{item.desc}</span>
          </motion.button>
        ))}
      </div>

      <div className={styles.stepActions}>
        <Button 
          variant="primary" 
          size="lg" 
          disabled={!resourceType}
          onClick={() => setStep(2)}
        >
          下一步
          <ArrowRightIcon size={16} />
        </Button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className={styles.stepContent}>
      <h2 className={styles.stepTitle}>填写资源信息</h2>
      <p className={styles.stepDesc}>提供资源的基本信息</p>

      <form className={styles.form} onSubmit={(e) => { e.preventDefault(); setStep(3); }}>
        <div className={styles.formGroup}>
          <label className={styles.label}>资源名称 *</label>
          <input
            type="text"
            className={styles.input}
            placeholder="例如: LangChain"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>官方链接 *</label>
          <input
            type="url"
            className={styles.input}
            placeholder="https://..."
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>简短描述 *</label>
          <textarea
            className={styles.textarea}
            placeholder="用一句话描述这个资源（中文 50 字以内）"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
            rows={3}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>分类</label>
          <select 
            className={styles.select}
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            <option value="">选择分类</option>
            <option value="llm">大语言模型</option>
            <option value="agent">AI Agent</option>
            <option value="rag">RAG 与检索</option>
            <option value="embedding">Embedding 模型</option>
            <option value="image">图像生成</option>
            <option value="audio">音频处理</option>
            <option value="devtools">开发工具</option>
            <option value="other">其他</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>标签</label>
          <input
            type="text"
            className={styles.input}
            placeholder="用逗号分隔，例如: Python, LLM, 开源"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          />
        </div>

        <div className={styles.stepActions}>
          <Button variant="ghost" onClick={() => setStep(1)}>
            上一步
          </Button>
          <Button variant="primary" type="submit">
            下一步
            <ArrowRightIcon size={16} />
          </Button>
        </div>
      </form>
    </div>
  );

  const renderStep3 = () => (
    <div className={styles.stepContent}>
      <h2 className={styles.stepTitle}>确认并提交</h2>
      <p className={styles.stepDesc}>请确认提交的信息是否正确</p>

      <div className={styles.preview}>
        <div className={styles.previewHeader}>
          <Badge variant="primary">{resourceType}</Badge>
          <h3 className={styles.previewTitle}>{formData.name}</h3>
        </div>
        
        <div className={styles.previewItem}>
          <span className={styles.previewLabel}>链接</span>
          <a href={formData.url} target="_blank" rel="noopener noreferrer" className={styles.previewLink}>
            <LinkIcon size={14} />
            {formData.url}
          </a>
        </div>

        <div className={styles.previewItem}>
          <span className={styles.previewLabel}>描述</span>
          <span className={styles.previewValue}>{formData.description}</span>
        </div>

        {formData.category && (
          <div className={styles.previewItem}>
            <span className={styles.previewLabel}>分类</span>
            <span className={styles.previewValue}>{formData.category}</span>
          </div>
        )}

        {formData.tags && (
          <div className={styles.previewItem}>
            <span className={styles.previewLabel}>标签</span>
            <div className={styles.previewTags}>
              {formData.tags.split(",").map((tag, i) => (
                <Badge key={i} variant="default" size="sm">{tag.trim()}</Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.stepActions}>
        <Button variant="ghost" onClick={() => setStep(2)}>
          上一步
        </Button>
        <Button variant="primary" onClick={handleSubmit}>
          <CheckCircleIcon size={16} />
          提交
        </Button>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <motion.div 
      className={styles.success}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className={styles.successIcon}>
        <CheckCircleIcon size={48} />
      </div>
      <h2 className={styles.successTitle}>提交成功！</h2>
      <p className={styles.successDesc}>
        感谢你的提交，我们会尽快审核并在 24 小时内更新。
      </p>
      <Button variant="primary" onClick={() => {
        setSubmitted(false);
        setStep(1);
        setResourceType(null);
        setFormData({ name: "", url: "", description: "", category: "", tags: "" });
      }}>
        继续提交
      </Button>
    </motion.div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <UploadIcon className={styles.headerIcon} size={32} />
        <div>
          <h1 className={styles.title}>提交资源</h1>
          <p className={styles.subtitle}>分享你的 AI 资源到社区</p>
        </div>
      </div>

      {/* Progress Steps */}
      {!submitted && (
        <div className={styles.progress}>
          {[1, 2, 3].map((s) => (
            <div 
              key={s}
              className={`${styles.progressStep} ${step >= s ? styles.active : ""} ${step > s ? styles.completed : ""}`}
            >
              <div className={styles.progressDot}>
                {step > s ? <CheckCircleIcon size={16} /> : s}
              </div>
              <span className={styles.progressLabel}>
                {s === 1 ? "选择类型" : s === 2 ? "填写信息" : "确认提交"}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Content */}
      <div className={styles.content}>
        {submitted ? renderSuccess() : (
          <>
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
          </>
        )}
      </div>
    </div>
  );
}
