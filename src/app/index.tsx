
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BUTTONS = [
  ['AC', '+/-', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', 'DEL', '='],
];

type Operator = '+' | '-' | '×' | '÷';

const calculate = (a: number, b: number, op: Operator) => {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
  }
};

const formatNumber = (value: number) => {
  if (!Number.isFinite(value)) return 'Error';

  return String(Number(value.toPrecision(12)));
};

export default function CalculatorScreen() {
  const [input, setInput] = useState('0');
  const [expressionBase, setExpressionBase] = useState('');
  const [accumulator, setAccumulator] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [inputStarted, setInputStarted] = useState(false);
  const [completedExpression, setCompletedExpression] = useState('');

  const clear = () => {
    setInput('0');
    setExpressionBase('');
    setAccumulator(null);
    setOperator(null);
    setInputStarted(false);
    setCompletedExpression('');
  };

  const currentValue = Number(input);

  // Calculate a live preview without changing the actual input.
  let result = currentValue;

  if (operator !== null && accumulator !== null) {
    result = inputStarted
      ? calculate(accumulator, currentValue, operator)
      : accumulator;
  }

  const display = formatNumber(result);

  const expression = completedExpression ||
    (operator !== null
      ? `${expressionBase}${inputStarted ? ` ${input}` : ''}`
      : expressionBase);

  const pressDigit = (digit: string) => {
    setCompletedExpression('');

    if (input === 'Error' || !inputStarted) {
      setInput(digit);
      setInputStarted(true);
      return;
    }

    if (input.replace('-', '').length >= 15) return;

    setInput(input === '0' ? digit : input + digit);
  };

  const pressOperator = (nextOperator: Operator) => {
    setCompletedExpression('');

    // Start a new calculation after pressing an operator
    // following a completed calculation.
    if (operator === null) {
      const value = Number(input);

      setAccumulator(value);
      setExpressionBase(`${input} ${nextOperator}`);
      setOperator(nextOperator);
      setInput('0');
      setInputStarted(false);
      return;
    }

    // Replace the operator if another operator is pressed
    // before entering the next number.
    if (!inputStarted) {
      setExpressionBase(
        expressionBase.slice(0, expressionBase.lastIndexOf(' ') + 1) +
        nextOperator
      );
      setOperator(nextOperator);
      return;
    }

    // Complete the pending operation before chaining the next one.
    const nextResult = calculate(
      accumulator as number,
      Number(input),
      operator
    );

    if (!Number.isFinite(nextResult)) {
      setInput('Error');
      setAccumulator(null);
      setOperator(null);
      setExpressionBase('');
      setInputStarted(false);
      return;
    }

    setExpressionBase(
      `${expressionBase} ${input} ${nextOperator}`
    );
    setAccumulator(nextResult);
    setOperator(nextOperator);
    setInput('0');
    setInputStarted(false);
  };

  const pressEquals = () => {
    if (operator === null || accumulator === null || !inputStarted) {
      return;
    }

    const finalResult = calculate(
      accumulator,
      Number(input),
      operator
    );

    const finalExpression = `${expressionBase} ${input} =`;

    setCompletedExpression(finalExpression);
    setInput(formatNumber(finalResult));
    setExpressionBase('');
    setAccumulator(null);
    setOperator(null);
    setInputStarted(true);
  };

  const press = (value: string) => {
    if (/^\d$/.test(value)) {
      pressDigit(value);
      return;
    }

    if (value === 'AC') {
      clear();
      return;
    }

    if (value === 'DEL') {
      if (!inputStarted || input === 'Error') {
        setInput('0');
        setInputStarted(false);
        return;
      }

      const updated = input.length <= 1 || input.length === 2 && input.startsWith('-')
        ? '0'
        : input.slice(0, -1);

      setInput(updated);
      setInputStarted(updated !== '0');
      setCompletedExpression('');
      return;
    }

    if (value === '.') {
      setCompletedExpression('');

      if (!inputStarted || input === 'Error') {
        setInput('0.');
        setInputStarted(true);
      } else if (!input.includes('.')) {
        setInput(input + '.');
      }
      return;
    }

    if (value === '+/-') {
      if (input !== '0' && input !== 'Error') {
        setInput(formatNumber(-Number(input)));
        setInputStarted(true);
        setCompletedExpression('');
      }
      return;
    }

    if (value === '%') {
      if (input !== 'Error') {
        setInput(formatNumber(Number(input) / 100));
        setInputStarted(true);
        setCompletedExpression('');
      }
      return;
    }

    if (value === '=') {
      pressEquals();
      return;
    }

    if (['+', '-', '×', '÷'].includes(value)) {
      pressOperator(value as Operator);
    }
  };

  const getButtonStyle = (label: string) => {
    if (label === '=') return styles.equal;
    if (['÷', '×', '-', '+'].includes(label)) return styles.operator;
    if (['AC', '+/-', '%', 'DEL'].includes(label)) return styles.action;
    return styles.number;
  };

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.displayContainer}>
        <View style={styles.displayCard}>
          <Text style={styles.displayLabel}>EXPRESSION</Text>

          <Text
            style={styles.expression}
            numberOfLines={2}
            adjustsFontSizeToFit
          >
            {expression || '0'}
          </Text>

          <View style={styles.resultDivider} />

          <Text style={styles.resultLabel}>RESULT</Text>

          <Text
            style={styles.display}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {display}
          </Text>
        </View>
      </View>

      <View style={styles.keypad}>
        {BUTTONS.map((row, rowIndex) => (
          <View style={styles.row} key={rowIndex}>
            {row.map(label => (
              <Pressable
                key={label}
                onPress={() => press(label)}
                accessibilityRole="button"
                accessibilityLabel={label}
                style={({ pressed }) => [
                  styles.button,
                  getButtonStyle(label),
                  pressed && styles.pressed,
                  label === '0' && styles.zero,
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    label === '=' && styles.equalText,
                    ['AC', '+/-', '%', 'DEL'].includes(label) &&
                      styles.actionText,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        ))}
      </View>

      <Text style={styles.footer}>MADE FOR EVERYDAY CALCULATIONS</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1018',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  subtitle: {
    color: '#858DA0',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 5,
  },
  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconText: {
    color: '#F0A33A',
    fontSize: 27,
  },
  displayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 25,
    paddingTop: 25,
  },
  displayCard: {
    backgroundColor: 'rgba(255,255,255,0.055)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 28,
    padding: 22,
    minHeight: 220,
    justifyContent: 'center',
  },
  displayLabel: {
    color: '#8992A5',
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 12,
  },
  expression: {
    color: '#B4BDCF',
    fontSize: 25,
    fontWeight: '400',
    textAlign: 'right',
    minHeight: 60,
  },
  resultDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.10)',
    marginVertical: 15,
  },
  resultLabel: {
    color: '#8992A5',
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 7,
    textAlign: 'right',
  },
  display: {
    color: '#FFFFFF',
    fontSize: 53,
    fontWeight: '300',
    textAlign: 'right',
  },
  keypad: {
    gap: 12,
    paddingBottom: 15,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    height: 68,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  number: {
    backgroundColor: 'rgba(255,255,255,0.075)',
    borderColor: 'rgba(255,255,255,0.10)',
  },
  operator: {
    backgroundColor: 'rgba(110,125,155,0.20)',
    borderColor: 'rgba(160,175,205,0.17)',
  },
  action: {
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderColor: 'rgba(255,255,255,0.16)',
  },
  equal: {
    backgroundColor: '#F0A33A',
    borderColor: '#FFC16B',
  },
  zero: {
    flex: 1,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '500',
  },
  actionText: {
    color: '#E6C58E',
    fontSize: 19,
  },
  equalText: {
    color: '#171717',
    fontSize: 27,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.65,
    transform: [{ scale: 0.96 }],
  },
  footer: {
    color: '#606A7D',
    fontSize: 9,
    textAlign: 'center',
    letterSpacing: 1.5,
    paddingBottom: 10,
  },
});
