# Git 工作流程指南

## 📋 基本命令

### 初始化和状态
```bash
# 查看当前状态
git status

# 查看提交历史
git log --oneline

# 查看详细历史
git log --graph --oneline --all
```

### 文件操作
```bash
# 添加文件到暂存区
git add <file-name>
git add .                    # 添加所有文件
git add *.js                 # 添加所有JS文件

# 查看文件差异
git diff                     # 工作区与暂存区差异
git diff --staged           # 暂存区与最新提交差异

# 撤销操作
git checkout -- <file>      # 撤销工作区修改
git reset HEAD <file>       # 从暂存区移除文件
```

### 提交操作
```bash
# 提交暂存区的文件
git commit -m "提交信息"

# 提交并添加所有文件
git commit -am "提交信息"

# 修改最后一次提交
git commit --amend -m "新的提交信息"
```

## 🌿 分支管理

### 分支操作
```bash
# 创建新分支
git branch <branch-name>

# 切换分支
git checkout <branch-name>

# 创建并切换到新分支
git checkout -b <branch-name>

# 合并分支
git merge <branch-name>

# 删除分支
git branch -d <branch-name>
```

## 🚀 远程仓库

### 添加远程仓库
```bash
# 添加远程仓库
git remote add origin <repository-url>

# 查看远程仓库
git remote -v

# 推送到远程仓库
git push -u origin main

# 从远程仓库拉取
git pull origin main

# 克隆仓库
git clone <repository-url>
```

## 📝 提交信息规范

### 格式
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### 类型说明
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式化
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

### 示例
```bash
git commit -m "feat(compression): add WebP format support"
git commit -m "fix(watermark): resolve position calculation issue"
git commit -m "docs: update installation guide"
```

## 🔍 常用工作流程

### 功能开发流程
```bash
# 1. 创建功能分支
git checkout -b feature/new-feature

# 2. 开发和提交
git add .
git commit -m "feat: implement new feature"

# 3. 切换到主分支
git checkout main

# 4. 合并功能分支
git merge feature/new-feature

# 5. 推送到远程仓库
git push origin main

# 6. 删除功能分支
git branch -d feature/new-feature
```

### 紧急修复流程
```bash
# 1. 创建修复分支
git checkout -b hotfix/urgent-fix

# 2. 修复问题
git add .
git commit -m "fix: resolve critical issue"

# 3. 合并到主分支
git checkout main
git merge hotfix/urgent-fix

# 4. 立即发布
git push origin main
```

## 🛠️ 项目特定指南

### MinPic 项目提交规范
```bash
# 压缩功能相关
git commit -m "feat(compression): add quality slider control"
git commit -m "fix(compression): resolve file size calculation"

# 水印功能相关
git commit -m "feat(watermark): implement text watermark positioning"
git commit -m "fix(watermark): fix opacity rendering issue"

# UI/UX 相关
git commit -m "feat(ui): add responsive design for mobile"
git commit -m "fix(ui): resolve button alignment issue"

# 构建和配置
git commit -m "chore(build): update Tailwind CSS configuration"
git commit -m "chore(deps): update package.json scripts"
```

### 忽略文件更新
```bash
# 更新 .gitignore 后提交
git add .gitignore
git commit -m "chore: update gitignore with node_modules"
```

## 🚨 常见问题解决

### 撤销操作
```bash
# 撤销最后一次提交（保留修改）
git reset --soft HEAD~1

# 撤销最后一次提交（丢弃修改）
git reset --hard HEAD~1

# 恢复已删除的文件
git checkout HEAD -- <file-name>
```

### 合并冲突
```bash
# 查看冲突文件
git status

# 手动解决冲突后
git add <conflict-file>
git commit -m "fix: resolve merge conflicts"
```

## 📊 项目状态检查

```bash
# 完整的项目状态检查
git status
git log --oneline -5
git branch -a
git remote -v
```

---

**Happy Coding!** 🎉