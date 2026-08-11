import pandas as pd


def calculate_technical_indicators(
    data: pd.DataFrame,
) -> pd.DataFrame:
    """
    Calculate technical indicators from OHLCV stock data.

    Handles both normal pandas columns and the
    MultiIndex structure returned by yfinance.
    """

    df = data.copy()

    # --------------------------------------------------
    # Normalize yfinance MultiIndex columns
    # --------------------------------------------------

    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)

    # Make sure columns have clean names
    df.columns = [
        str(column).strip()
        for column in df.columns
    ]

    # Make sure data is in chronological order
    df = df.sort_index()

    # --------------------------------------------------
    # Validate required columns
    # --------------------------------------------------

    required_columns = [
        "Open",
        "High",
        "Low",
        "Close",
        "Volume",
    ]

    missing_columns = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    # --------------------------------------------------
    # Make sure price columns are numeric
    # --------------------------------------------------

    df["Open"] = pd.to_numeric(
        df["Open"],
        errors="coerce",
    )

    df["High"] = pd.to_numeric(
        df["High"],
        errors="coerce",
    )

    df["Low"] = pd.to_numeric(
        df["Low"],
        errors="coerce",
    )

    df["Close"] = pd.to_numeric(
        df["Close"],
        errors="coerce",
    )

    df["Volume"] = pd.to_numeric(
        df["Volume"],
        errors="coerce",
    )

    # Remove rows without a closing price
    df = df.dropna(subset=["Close"])

    # --------------------------------------------------
    # Moving Averages
    # --------------------------------------------------

    # 20-day Simple Moving Average
    df["SMA_20"] = (
        df["Close"]
        .rolling(window=20)
        .mean()
    )

    # 50-day Simple Moving Average
    df["SMA_50"] = (
        df["Close"]
        .rolling(window=50)
        .mean()
    )

    # 20-day Exponential Moving Average
    df["EMA_20"] = (
        df["Close"]
        .ewm(
            span=20,
            adjust=False,
        )
        .mean()
    )

    # --------------------------------------------------
    # Returns
    # --------------------------------------------------

    # Daily percentage return
    df["Daily_Return"] = (
        df["Close"].pct_change()
    )

    # Cumulative return
    df["Cumulative_Return"] = (
        1 + df["Daily_Return"]
    ).cumprod() - 1

    # --------------------------------------------------
    # Volatility
    # --------------------------------------------------

    # 20-day rolling annualized volatility
    df["Volatility_20"] = (
        df["Daily_Return"]
        .rolling(window=20)
        .std()
        * (252 ** 0.5)
    )

    # --------------------------------------------------
    # RSI
    # --------------------------------------------------

    delta = df["Close"].diff()

    gain = delta.clip(lower=0)
    loss = -delta.clip(upper=0)

    average_gain = (
        gain
        .rolling(window=14)
        .mean()
    )

    average_loss = (
        loss
        .rolling(window=14)
        .mean()
    )

    # Avoid division by zero
    rs = average_gain / average_loss.replace(
        0,
        float("nan"),
    )

    df["RSI_14"] = 100 - (
        100 / (1 + rs)
    )

    # --------------------------------------------------
    # MACD
    # --------------------------------------------------

    ema_12 = (
        df["Close"]
        .ewm(
            span=12,
            adjust=False,
        )
        .mean()
    )

    ema_26 = (
        df["Close"]
        .ewm(
            span=26,
            adjust=False,
        )
        .mean()
    )

    df["MACD"] = (
        ema_12 - ema_26
    )

    df["MACD_Signal"] = (
        df["MACD"]
        .ewm(
            span=9,
            adjust=False,
        )
        .mean()
    )

    df["MACD_Histogram"] = (
        df["MACD"]
        - df["MACD_Signal"]
    )

    return df