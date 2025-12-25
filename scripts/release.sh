#!/bin/bash

# Release script for react-tanstack-table-ultimate
# Usage: ./scripts/release.sh [patch|minor|major]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default to patch if no argument provided
VERSION_TYPE=${1:-patch}

# Validate version type
if [[ ! "$VERSION_TYPE" =~ ^(patch|minor|major)$ ]]; then
    echo -e "${RED}Error: Invalid version type. Use 'patch', 'minor', or 'major'${NC}"
    exit 1
fi

echo -e "${YELLOW}🚀 Starting release process...${NC}"

# Check if we're in a git repository
if ! git rev-parse --is-inside-work-tree > /dev/null 2>&1; then
    echo -e "${RED}Error: Not a git repository${NC}"
    exit 1
fi

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    echo -e "${RED}Error: You have uncommitted changes. Please commit or stash them first.${NC}"
    exit 1
fi

# Check if on main/master branch
CURRENT_BRANCH=$(git branch --show-current)
if [[ "$CURRENT_BRANCH" != "main" && "$CURRENT_BRANCH" != "master" ]]; then
    echo -e "${YELLOW}Warning: You are on branch '$CURRENT_BRANCH', not main/master${NC}"
    read -p "Do you want to continue? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Pull latest changes
echo -e "${YELLOW}📥 Pulling latest changes...${NC}"
git pull origin "$CURRENT_BRANCH"

# Clean and build
echo -e "${YELLOW}🧹 Cleaning dist folder...${NC}"
npm run clean

echo -e "${YELLOW}🔨 Building package...${NC}"
npm run build

# Run type check
echo -e "${YELLOW}🔍 Running type check...${NC}"
npm run typecheck

# Get current version before bump
CURRENT_VERSION=$(node -p "require('./package.json').version")
echo -e "${GREEN}Current version: $CURRENT_VERSION${NC}"

# Bump version
echo -e "${YELLOW}📦 Bumping $VERSION_TYPE version...${NC}"
npm version "$VERSION_TYPE" -m "chore(release): v%s"

# Get new version
NEW_VERSION=$(node -p "require('./package.json').version")
echo -e "${GREEN}New version: $NEW_VERSION${NC}"

# Publish to npm
echo -e "${YELLOW}🚀 Publishing to npm...${NC}"
npm publish

# Push to GitHub with tags
echo -e "${YELLOW}📤 Pushing to GitHub...${NC}"
git push origin "$CURRENT_BRANCH" --follow-tags

echo -e "${GREEN}✅ Successfully released v$NEW_VERSION!${NC}"
echo -e "${GREEN}📦 npm: https://www.npmjs.com/package/react-tanstack-table-ultimate${NC}"
echo -e "${GREEN}🐙 GitHub: https://github.com/Ali338991/tanstack-table-ultimate/releases/tag/v$NEW_VERSION${NC}"
