# Step 4 · Prepare the target project

> Corresponds to Developer Harness step `dev_settings`.

**Goal.** Select an integration method, confirm the project directory, check Git, and document the target environment.
**Completion criteria.** The project directory and environment report are recorded, or the customer chooses to skip code integration.

## Step 1 · Select an integration method

Ask how the customer wants to proceed.

1. **Generate integration code.** Inspect the target project and implement the integration.
2. **Skip code integration.** Continue to acceptance planning if the code already exists or another team will implement it.

- To generate code, proceed to step 2.
- To skip code integration, mark this step `DONE`, record `integration.mode="skip"`, mark system design and coding `SKIPPED`, and proceed to acceptance planning. The customer can return to this step to change the choice.

The customer can select the skip option at this step.

## Step 2 · Confirm the project directory

Confirm the current workspace root as the target project, or ask the customer for an absolute path. Record it and use that directory for subsequent file and Git operations, for example `git -C "<project-directory>" ...`.

If the project differs from the current workspace, move its `.worldfirst/` progress directory into the selected project, add it to that project's `.git/info/exclude`, and tell the customer which workspace to open when resuming.

## Step 3 · Check the Git state before inspecting the project

Run the following checks from the confirmed project directory. Discuss the applicable Git options and carry out the customer's choice before inspecting the project environment.

```bash
git --version                                         # 1 Whether Git is installed
git -C "<project-directory>" rev-parse --is-inside-work-tree   # 2 Whether Git Repository
git -C "<project-directory>" rev-parse --abbrev-ref HEAD       # 3 Current Branch
git -C "<project-directory>" status --porcelain                # 3 No changes submitted
```

**Git operation limits.** Use read-only commands such as `git --version`, `rev-parse`, and `status`. With the customer's consent, this step may use `git init`, `git checkout -b`, or `git checkout <Branch>`. Preserve existing work and avoid `commit`, `push`, `stash`, `reset`, or `clean` during project setup.

### A. Check whether Git is installed

- If Git is installed, continue to section B.
- If Git is unavailable, check the platform and available package manager with `uname -s`, `command -v brew`, `apt-get`, `dnf`, `yum`, or `winget --version`. Ask the customer to choose a path.
  1. Authorize installing Git.
  2. Install Git separately and return to this step.
  3. Continue with code generation without Git or branch tracking.
  - For option 1, run the appropriate command, such as `brew install git`, `sudo apt-get install -y git`, `sudo dnf install -y git`, or `winget install --id Git.Git -e`. Verify `git --version` before continuing. If installation requires interaction or the package manager is unavailable, explain the blocker and ask the customer to finish installation.
  - For option 2, rerun the Git checks after installation.
  - For option 3, proceed to step 4 and record that Git is unused.

### B. Check whether the project is a Git repository

- If the project is outside a Git repository, ask the customer to choose an option.
  1. Initialize Git and create a `worldfirst-integration` branch.
  2. Select a different project directory.
  3. Continue with code generation without Git.
  - For option 1, run `git -C "<project-directory>" init` and `git -C "<project-directory>" checkout -b worldfirst-integration`. Add `.worldfirst/` to `.git/info/exclude`, then proceed to step 4.
  - For option 2, return to step 2 and rerun the checks for the selected directory.
  - For option 3, proceed to step 4 and record that Git is unused.
- If the project is a Git repository, continue to section C.

### C. Review the branch and uncommitted changes

Show the current branch and the `status --porcelain` output. If `.worldfirst/` appears, check that `.git/info/exclude` excludes it.

- **Clean worktree.** Ask the customer how to proceed.
  1. Create a `worldfirst-integration` branch.
  2. Continue on the current branch.
  - For option 1, run `git -C "<project-directory>" checkout -b worldfirst-integration` or, if it exists, `git -C "<project-directory>" checkout worldfirst-integration`. Then proceed to step 4.
  - For option 2, proceed to step 4 on the current branch.
- **Uncommitted changes.** Give the customer control over how to preserve their work.
  1. Let the customer handle the changes and rerun the checks afterward.
  2. Carry the current changes into a new integration branch.
  3. Continue on the current branch with its existing changes.
  - For option 1, wait for the customer to handle the changes. Rerun `status --porcelain` and continue only once the worktree is ready. Use `checkout -b worldfirst-integration` if the customer chose a new branch.
  - For option 2, run `git -C "<project-directory>" checkout -b worldfirst-integration` and proceed to step 4.
  - For option 3, proceed to step 4 on the current branch.

## Step 4 · Report the project environment

Before reporting, verify that the Git checks are complete and the customer's chosen action was carried out, or that the customer explicitly chose to proceed without Git.

View the source code of the target module, build the list and configuration (e.g. `pom.xml`, `build.gradle`, `package.json`, `go.mod`, `requirements.txt`/`pyproject.toml`, `composer.json`). Give priority to the language specified by the client, or follow the language of the module actually responsible for external calls. When multiple modules are equally appropriate or cannot be judged from engineering, ask the client to select the target module or language.

Write a Markdown report covering the target language and version, build tool, framework, key dependencies, project structure, configuration, and Git status.

Mark this step `DONE`. Record `integration.mode="code"`, `projectDir`, `git`, and `environment`. Summarize the outcome and offer to proceed to system design.
