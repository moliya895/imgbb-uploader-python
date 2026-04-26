/**
 * Jest 配置文件
 * Gallery Viewer Phase 2 测试配置
 */

export default {
    // 测试环境
    testEnvironment: 'jsdom',
    
    // 不使用转换器（使用原生 ES 模块）
    transform: {},
    
    // 模块名称映射
    moduleNameMapper: {
        '^(\\.{1,2}/.*)\\.js$': '$1'
    },
    
    // 测试文件匹配模式
    testMatch: [
        '**/tests/**/*.test.js',
        '**/tests/**/*.pbt.test.js'
    ],
    
    // 覆盖率收集
    collectCoverageFrom: [
        'static/js/**/*.js',
        '!static/js/**/*.test.js',
        '!static/js/**/*.pbt.test.js',
        '!static/js/**/test-*.js'
    ],
    
    // 覆盖率阈值
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 85,
            lines: 85,
            statements: 85
        }
    },
    
    // 覆盖率报告格式
    coverageReporters: [
        'text',
        'text-summary',
        'html',
        'lcov'
    ],
    
    // 测试超时时间（毫秒）
    testTimeout: 10000,
    
    // 详细输出
    verbose: true,
    
    // 最大并发数
    maxWorkers: '50%',
    
    // 清除模拟
    clearMocks: true,
    
    // 每次测试后重置模拟
    resetMocks: false,
    
    // 每次测试后恢复模拟
    restoreMocks: true
};
